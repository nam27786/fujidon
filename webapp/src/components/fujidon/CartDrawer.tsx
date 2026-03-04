import { useState, useRef, useEffect } from "react";
import {
  X, Plus, Minus, Trash2, ShoppingBag, Loader2, CheckCircle2,
  Search, Tag, MapPin, User, Phone, Gift, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore, formatPrice } from "@/lib/cartStore";
import { sendZaloOrder } from "@/lib/zalo";
import { wards, type Ward, shippingFeeLabel } from "@/data/hcmcWards";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

// ---- Types ----
interface CustomerInfo {
  id: string;
  name: string;
  phone: string;
  points: number;
  verified: boolean;
}

interface PromoInfo {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  description: string;
}

type PhoneLookupState = "idle" | "loading" | "found-verified" | "found-unverified" | "not-found" | "registered";

// ---- VAT calculation (prices include VAT) ----
const DRINK_CATEGORIES = ["drink"];
const VAT_FOOD_RATE = 0.08;
const VAT_DRINK_RATE = 0.10;

function calcVat(items: ReturnType<typeof useCartStore.getState>["items"]) {
  let foodSubtotal = 0;
  let drinkSubtotal = 0;
  for (const c of items) {
    const lineTotal = c.item.price * c.quantity;
    if (DRINK_CATEGORIES.includes(c.item.category)) drinkSubtotal += lineTotal;
    else foodSubtotal += lineTotal;
  }
  const vatFood = Math.round(foodSubtotal * (VAT_FOOD_RATE / (1 + VAT_FOOD_RATE)));
  const vatDrink = Math.round(drinkSubtotal * (VAT_DRINK_RATE / (1 + VAT_DRINK_RATE)));
  return { vatFood, vatDrink, hasDrink: drinkSubtotal > 0, hasFood: foodSubtotal > 0 };
}

function calcDiscount(promo: PromoInfo | null, subtotal: number): number {
  if (!promo) return 0;
  if (promo.discountType === "percent") return Math.round(subtotal * promo.discountValue / 100);
  return Math.min(promo.discountValue, subtotal);
}

// ---- Ward Dropdown ----
interface WardDropdownProps {
  selected: Ward | null;
  onSelect: (ward: Ward) => void;
}

function WardDropdown({ selected, onSelect }: WardDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = wards.filter((w) =>
    w.name.toLowerCase().includes(query.toLowerCase()) ||
    w.zone.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 40);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between font-dm text-sm px-3 py-2.5 bg-background border border-border focus:border-primary focus:outline-none text-foreground transition-colors"
      >
        <span className={selected ? "text-foreground" : "text-muted-foreground"}>
          {selected ? selected.name : "Chọn phường / xã *"}
        </span>
        <div className="flex items-center gap-2 flex-shrink-0">
          {selected && (
            <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-sm">
              {shippingFeeLabel(selected.shippingFee)}
            </span>
          )}
          <ChevronDown size={14} className="text-muted-foreground" />
        </div>
      </button>

      {open && (
        <div className="absolute z-[200] left-0 right-0 top-full mt-1 bg-card border border-border shadow-xl max-h-56 flex flex-col">
          <div className="p-2 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-2 bg-background border border-border px-2 py-1.5">
              <Search size={13} className="text-muted-foreground flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Tìm phường, xã..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent font-dm text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <p className="text-center font-dm text-xs text-muted-foreground py-4">Không tìm thấy</p>
            ) : (
              filtered.map((w) => (
                <button
                  key={w.name}
                  type="button"
                  onClick={() => { onSelect(w); setOpen(false); setQuery(""); }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-secondary/60 transition-colors"
                >
                  <div>
                    <span className="font-dm text-sm text-foreground">{w.name}</span>
                    <span className="font-dm text-xs text-muted-foreground ml-2">· {w.zone}</span>
                  </div>
                  <span className="text-xs text-emerald-400 font-medium ml-2 flex-shrink-0">
                    {shippingFeeLabel(w.shippingFee)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Main CartDrawer ----
export default function CartDrawer() {
  const { items, isOpen, closeCart, increment, decrement, remove, clear, total, setItemNote } = useCartStore();

  // Customer lookup
  const [phone, setPhone] = useState("");
  const [phoneLookupState, setPhoneLookupState] = useState<PhoneLookupState>("idle");
  const [customer, setCustomer] = useState<CustomerInfo | null>(null);
  const [registerName, setRegisterName] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);

  // Address
  const [addressText, setAddressText] = useState("");
  const [selectedWard, setSelectedWard] = useState<Ward | null>(null);

  // Promo
  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promo, setPromo] = useState<PromoInfo | null>(null);
  const [promoError, setPromoError] = useState("");

  // General order note
  const [note, setNote] = useState("");

  // Submission
  const [orderLoading, setOrderLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const subtotal = total();
  const shippingFee = selectedWard?.shippingFee ?? 0;
  const discount = calcDiscount(promo, subtotal);
  const grandTotal = subtotal + shippingFee - discount;
  const { vatFood, vatDrink, hasDrink, hasFood } = calcVat(items);

  const GIFT_THRESHOLD = 260000;
  const GIFT_NUDGE = 200000;
  const amountToGift = GIFT_THRESHOLD - subtotal;
  const showGiftBanner = subtotal >= GIFT_THRESHOLD;
  const showGiftNudge = subtotal >= GIFT_NUDGE && subtotal < GIFT_THRESHOLD;

  // ---- Phone lookup ----
  const handlePhoneLookup = async () => {
    const cleaned = phone.trim().replace(/\s/g, "");
    if (!cleaned || cleaned.length < 9) return;
    setPhoneLookupState("loading");
    setCustomer(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/customers/${encodeURIComponent(cleaned)}`);
      if (res.ok) {
        const json = (await res.json()) as { data: CustomerInfo };
        setCustomer(json.data);
        setPhoneLookupState(json.data.verified ? "found-verified" : "found-unverified");
      } else if (res.status === 404) {
        setPhoneLookupState("not-found");
      } else {
        setPhoneLookupState("idle");
      }
    } catch {
      setPhoneLookupState("not-found");
    }
  };

  // ---- Register new customer ----
  const handleRegister = async () => {
    const cleaned = phone.trim().replace(/\s/g, "");
    if (!cleaned || !registerName.trim()) return;
    setRegisterLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/customers/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: registerName.trim(), phone: cleaned }),
      });
      if (res.ok) {
        setPhoneLookupState("registered");
      }
    } catch {
      // silently fail, still show registered message
      setPhoneLookupState("registered");
    } finally {
      setRegisterLoading(false);
    }
  };

  // ---- Promo lookup ----
  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoLoading(true);
    setPromoError("");
    setPromo(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/promos/${encodeURIComponent(code)}`);
      if (res.ok) {
        const json = (await res.json()) as { data: PromoInfo };
        setPromo(json.data);
      } else {
        setPromoError("Mã không hợp lệ hoặc đã hết hạn");
      }
    } catch {
      setPromoError("Không thể kiểm tra mã. Thử lại sau.");
    } finally {
      setPromoLoading(false);
    }
  };

  // ---- Submit order ----
  const handleSendOrder = async () => {
    if (items.length === 0) return;
    const cleaned = phone.trim().replace(/\s/g, "");
    if (!cleaned || !addressText.trim() || !selectedWard) return;

    const customerName = customer?.name ?? registerName.trim() ?? "Khách";

    setOrderLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone: cleaned,
          note: note.trim(),
          address: {
            street: addressText.trim(),
            ward: selectedWard.name,
          },
          promoCode: promo?.code ?? null,
          items: items.map((c) => ({
            id: c.item.id,
            name: c.item.name,
            nameJP: c.item.nameJP,
            quantity: c.quantity,
            price: c.item.price,
            itemNote: c.itemNote,
          })),
        }),
      });

      const json = (await res.json()) as {
        data?: { success: boolean; fallback?: boolean; orderText?: string };
        error?: { message: string };
      };

      if (json.data?.success) {
        setSent(true);
        clear();
        setTimeout(() => { setSent(false); closeCart(); }, 3500);
      } else if (json.data?.fallback && json.data?.orderText) {
        sendZaloOrder(json.data.orderText);
      } else {
        throw new Error("Order failed");
      }
    } catch {
      // Fallback to Zalo
      const lines = items.map(
        (c) => `• ${c.item.name} x${c.quantity} = ${formatPrice(c.item.price * c.quantity)}`
          + (c.itemNote ? ` (${c.itemNote})` : "")
      );
      const orderText = [
        "🍱 ĐƠN HÀNG FUJIDON",
        "━━━━━━━━━━━━━━━━",
        `👤 Khách: ${customerName}`,
        `📞 SĐT: ${cleaned}`,
        `📍 Địa chỉ: ${addressText}, ${selectedWard.name}`,
        "━━━━━━━━━━━━━━━━",
        ...lines,
        "━━━━━━━━━━━━━━━━",
        `Tạm tính: ${formatPrice(subtotal)}`,
        `Phí ship: ${formatPrice(shippingFee)}`,
        ...(discount > 0 ? [`Giảm giá: -${formatPrice(discount)}`] : []),
        `💰 TỔNG: ${formatPrice(grandTotal)}`,
        ...(note ? [`📝 Ghi chú: ${note}`] : []),
      ].join("\n");
      sendZaloOrder(orderText);
    } finally {
      setOrderLoading(false);
    }
  };

  if (!isOpen) return null;

  const canSubmit = phone.trim().length >= 9 && addressText.trim().length > 0 && selectedWard !== null && items.length > 0;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm animate-fade-in" onClick={closeCart} />

      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-card border-l border-border flex flex-col animate-slide-in-right shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} className="text-primary" />
            <h2 className="font-noto text-foreground font-semibold text-base">Giỏ Hàng</h2>
            {items.length > 0 && (
              <span className="bg-primary text-primary-foreground font-dm text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {items.reduce((s, c) => s + c.quantity, 0)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && !sent && (
              <button onClick={clear} className="font-dm text-xs text-muted-foreground hover:text-destructive transition-colors">
                Xóa tất cả
              </button>
            )}
            <button onClick={closeCart} className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Success state */}
        {sent ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 size={36} className="text-green-500" />
            </div>
            <div>
              <p className="font-noto text-foreground font-semibold text-lg mb-1">Đặt hàng thành công!</p>
              <p className="font-dm text-muted-foreground text-sm">Nhân viên sẽ xác nhận đơn và liên hệ sớm nhất!</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto min-h-0">
            {/* Items list */}
            <div className="px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                    <ShoppingBag size={28} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-noto text-foreground font-medium mb-1">Giỏ hàng trống</p>
                    <p className="font-dm text-muted-foreground text-sm">Chọn món từ thực đơn để thêm vào giỏ</p>
                  </div>
                </div>
              ) : (
                items.map((cartItem) => (
                  <div key={cartItem.item.id} className="flex gap-3 bg-secondary/40 rounded-sm p-3 border border-border/50">
                    <div className="w-14 h-14 rounded-sm overflow-hidden flex-shrink-0">
                      <img src={cartItem.item.image} alt={cartItem.item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-noto text-foreground text-xs font-medium leading-snug line-clamp-2">{cartItem.item.name}</h4>
                        <button onClick={() => remove(cartItem.item.id)} className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0 mt-0.5">
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-1.5">
                        <div className="flex items-center gap-1.5 bg-background rounded-sm px-2 py-1 border border-border">
                          <button onClick={() => decrement(cartItem.item.id)} className="text-muted-foreground hover:text-foreground transition-colors"><Minus size={11} /></button>
                          <span className="font-dm text-foreground text-xs font-medium w-4 text-center">{cartItem.quantity}</span>
                          <button onClick={() => increment(cartItem.item.id)} className="text-muted-foreground hover:text-foreground transition-colors"><Plus size={11} /></button>
                        </div>
                        <span className="font-mincho text-primary font-bold text-xs">{formatPrice(cartItem.item.price * cartItem.quantity)}</span>
                      </div>
                      <input
                        type="text"
                        placeholder="Ghi chú món này..."
                        value={cartItem.itemNote}
                        onChange={(e) => setItemNote(cartItem.item.id, e.target.value)}
                        className="w-full mt-1.5 font-dm text-xs px-2 py-1 bg-background border border-border/50 focus:border-primary focus:outline-none text-foreground placeholder:text-muted-foreground/60 transition-colors rounded-none"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Gift banner (only when items exist) */}
            {items.length > 0 && (
              <div className="px-5 pb-3">
                {showGiftBanner ? (
                  <div className="flex items-center gap-2.5 bg-primary px-3 py-2.5 rounded-sm shadow-md">
                    <Gift size={16} className="text-primary-foreground flex-shrink-0 animate-bounce" />
                    <p className="font-dm text-sm text-primary-foreground font-semibold tracking-wide">
                      🎁 TẶNG Trứng Ngâm Tương Lòng Đào!
                    </p>
                  </div>
                ) : showGiftNudge ? (
                  <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-sm">
                    <Gift size={14} className="text-amber-400 flex-shrink-0" />
                    <p className="font-dm text-xs text-amber-400">
                      Thêm <span className="font-semibold">{formatPrice(amountToGift)}</span> để nhận Trứng Ngâm Tương Lòng Đào
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {/* Order form (only when items exist) */}
            {items.length > 0 && (
              <div className="border-t border-border px-5 py-4 space-y-4">

                {/* Section: Customer phone lookup */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Phone size={13} className="text-muted-foreground" />
                    <span className="font-dm text-xs text-muted-foreground uppercase tracking-wider">Tích điểm</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="tel"
                      placeholder="Số điện thoại *"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setPhoneLookupState("idle");
                        setCustomer(null);
                      }}
                      onKeyDown={(e) => { if (e.key === "Enter") handlePhoneLookup(); }}
                      className="flex-1 font-dm text-sm px-3 py-2 bg-background border border-border focus:border-primary focus:outline-none rounded-none text-foreground placeholder:text-muted-foreground transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handlePhoneLookup}
                      disabled={phoneLookupState === "loading" || phone.trim().length < 9}
                      className="flex-shrink-0 font-dm text-xs px-3 py-2 bg-secondary border border-border hover:bg-secondary/80 text-foreground disabled:opacity-50 transition-colors flex items-center gap-1"
                    >
                      {phoneLookupState === "loading" ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />}
                      Tra cứu
                    </button>
                  </div>

                  {/* Phone lookup result */}
                  {phoneLookupState === "found-verified" && customer && (
                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-sm">
                      <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                      <p className="font-dm text-xs text-emerald-400">
                        Xin chào <span className="font-semibold">{customer.name}</span>! Điểm tích lũy: <span className="font-semibold">{customer.points}</span>
                      </p>
                    </div>
                  )}
                  {phoneLookupState === "found-unverified" && (
                    <div className="bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-sm">
                      <p className="font-dm text-xs text-amber-400">Tài khoản đang chờ xác nhận từ admin.</p>
                    </div>
                  )}
                  {phoneLookupState === "not-found" && (
                    <div className="space-y-2 bg-secondary/40 border border-border p-3 rounded-sm">
                      <p className="font-dm text-xs text-muted-foreground">Chưa có tài khoản. Đăng ký tích điểm:</p>
                      <input
                        type="text"
                        placeholder="Họ tên của bạn *"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        className="w-full font-dm text-sm px-3 py-2 bg-background border border-border focus:border-primary focus:outline-none rounded-none text-foreground placeholder:text-muted-foreground transition-colors"
                      />
                      <button
                        type="button"
                        onClick={handleRegister}
                        disabled={registerLoading || !registerName.trim()}
                        className="w-full font-dm text-xs py-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-1"
                      >
                        {registerLoading ? <Loader2 size={12} className="animate-spin" /> : <User size={12} />}
                        Đăng ký tích điểm
                      </button>
                    </div>
                  )}
                  {phoneLookupState === "registered" && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-sm">
                      <p className="font-dm text-xs text-emerald-400">Đăng ký thành công! Admin sẽ xác nhận sớm.</p>
                    </div>
                  )}
                </div>

                {/* Section: Delivery address */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin size={13} className="text-muted-foreground" />
                    <span className="font-dm text-xs text-muted-foreground uppercase tracking-wider">Địa chỉ giao hàng</span>
                  </div>

                  <input
                    type="text"
                    placeholder="Số nhà, tên đường * (vd: 90/11 CMT8)"
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    className="w-full font-dm text-sm px-3 py-2 bg-background border border-border focus:border-primary focus:outline-none rounded-none text-foreground placeholder:text-muted-foreground transition-colors"
                  />

                  <WardDropdown selected={selectedWard} onSelect={setSelectedWard} />

                  {selectedWard && (
                    <div className="flex items-center gap-1.5 text-xs font-dm text-emerald-400">
                      <span>Phí giao:</span>
                      <span className="font-semibold">{formatPrice(selectedWard.shippingFee)}</span>
                      <span className="text-muted-foreground">· {selectedWard.zone}</span>
                    </div>
                  )}
                </div>

                {/* Section: Promo code */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Tag size={13} className="text-muted-foreground" />
                    <span className="font-dm text-xs text-muted-foreground uppercase tracking-wider">Mã giảm giá</span>
                  </div>

                  {promo ? (
                    <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                        <div>
                          <span className="font-dm text-xs font-semibold text-emerald-400">{promo.code}</span>
                          <p className="font-dm text-xs text-emerald-400/80">{promo.description}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setPromo(null); setPromoInput(""); }}
                        className="text-muted-foreground hover:text-destructive transition-colors ml-2"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nhập mã..."
                        value={promoInput}
                        onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                        onKeyDown={(e) => { if (e.key === "Enter") handleApplyPromo(); }}
                        className="flex-1 font-dm text-sm px-3 py-2 bg-background border border-border focus:border-primary focus:outline-none rounded-none text-foreground placeholder:text-muted-foreground transition-colors uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoInput.trim()}
                        className="flex-shrink-0 font-dm text-xs px-3 py-2 bg-secondary border border-border hover:bg-secondary/80 text-foreground disabled:opacity-50 transition-colors"
                      >
                        {promoLoading ? <Loader2 size={12} className="animate-spin" /> : "Áp dụng"}
                      </button>
                    </div>
                  )}

                  {promoError && (
                    <p className="font-dm text-xs text-destructive">{promoError}</p>
                  )}
                </div>

                {/* Section: General note */}
                <textarea
                  placeholder="Ghi chú đơn hàng (dị ứng, yêu cầu đặc biệt...)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  className="w-full font-dm text-sm px-3 py-2 bg-background border border-border focus:border-primary focus:outline-none rounded-none text-foreground placeholder:text-muted-foreground transition-colors resize-none"
                />

                {/* Price summary */}
                <div className="space-y-1.5 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-dm text-muted-foreground text-xs">Tạm tính</span>
                    <span className="font-dm text-foreground text-xs">{formatPrice(subtotal)}</span>
                  </div>
                  {hasFood && (
                    <div className="flex items-center justify-between">
                      <span className="font-dm text-muted-foreground/70 text-xs">└ VAT đồ ăn (8%)</span>
                      <span className="font-dm text-muted-foreground/70 text-xs">{formatPrice(vatFood)}</span>
                    </div>
                  )}
                  {hasDrink && (
                    <div className="flex items-center justify-between">
                      <span className="font-dm text-muted-foreground/70 text-xs">└ VAT thức uống (10%)</span>
                      <span className="font-dm text-muted-foreground/70 text-xs">{formatPrice(vatDrink)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-dm text-muted-foreground text-xs">Phí giao hàng</span>
                    <span className="font-dm text-foreground text-xs">
                      {selectedWard ? formatPrice(shippingFee) : "—"}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="font-dm text-emerald-400 text-xs">Giảm giá ({promo?.code})</span>
                      <span className="font-dm text-emerald-400 text-xs">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1.5 border-t border-border">
                    <span className="font-dm text-muted-foreground text-sm font-medium">Tổng cộng</span>
                    <span className="font-mincho text-primary font-bold text-xl">{formatPrice(grandTotal)}</span>
                  </div>
                  <p className="font-dm text-xs text-muted-foreground/40 pt-0.5">
                    Giá đã bao gồm VAT
                  </p>
                </div>

                {/* Submit button */}
                <Button
                  onClick={handleSendOrder}
                  disabled={orderLoading || !canSubmit}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-dm tracking-wide rounded-none py-5 flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {orderLoading ? (
                    <><Loader2 size={16} className="animate-spin" /> Đang đặt hàng...</>
                  ) : (
                    <><ShoppingBag size={16} /> Đặt Hàng</>
                  )}
                </Button>

                {!canSubmit && items.length > 0 && (
                  <p className="text-center font-dm text-xs text-muted-foreground/60">
                    {!phone.trim() ? "Nhập số điện thoại để đặt hàng" :
                     !addressText.trim() ? "Nhập địa chỉ giao hàng" :
                     !selectedWard ? "Chọn phường / xã" : ""}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
