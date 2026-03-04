import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Phone, Star, Gift, ChevronRight, CheckCircle, Clock, Loader2, AlertCircle, ArrowLeft, History } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface OrderAddress {
  streetNo?: string;
  street?: string;
  ward?: string;
}

interface Order {
  id: string;
  createdAt: string;
  items: string;
  totalAmount: number;
  status: "pending" | "confirmed" | "done";
  pointsEarned?: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  points: number;
  isVerified: boolean;
  orders?: Order[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatPrice = (n: number) => n.toLocaleString("vi-VN") + "đ";

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
};

const parseItems = (raw: string): OrderItem[] => {
  try {
    return JSON.parse(raw) as OrderItem[];
  } catch {
    return [];
  }
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  done: "Hoàn thành",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  done: "bg-green-500/20 text-green-400 border-green-500/30",
};

// ─── Animated counter ────────────────────────────────────────────────────────

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const start = 0;
    const end = value;
    const duration = 900;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current !== null) cancelAnimationFrame(raf.current); };
  }, [value]);

  return <span>{display}</span>;
}

// ─── Points card ─────────────────────────────────────────────────────────────

function PointsCard({ customer }: { customer: Customer }) {
  const POINTS_PER_REWARD = 10;
  const progress = (customer.points % POINTS_PER_REWARD) / POINTS_PER_REWARD;
  const pointsToNext = POINTS_PER_REWARD - (customer.points % POINTS_PER_REWARD);
  const ordersToNext = Math.ceil(pointsToNext / 1);

  return (
    <div className="rounded-xl bg-[#1a1210] border border-[#3d2a1e] p-6 relative overflow-hidden">
      {/* Decorative bg */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-white/50 text-xs uppercase tracking-widest font-dm mb-1">Điểm Tích Lũy</p>
            <div className="flex items-end gap-2">
              <span className="font-mincho text-6xl font-bold text-amber-400 leading-none">
                <AnimatedNumber value={customer.points} />
              </span>
              <span className="text-white/40 text-lg mb-1">điểm</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {customer.isVerified ? (
              <span className="flex items-center gap-1 text-green-400 text-xs font-dm bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
                <CheckCircle size={10} /> Đã xác nhận
              </span>
            ) : (
              <span className="flex items-center gap-1 text-yellow-400 text-xs font-dm bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2 py-0.5">
                <Clock size={10} /> Chờ xác nhận
              </span>
            )}
          </div>
        </div>

        {/* Progress to next reward */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-white/40 font-dm">
            <span>Tiến trình phần thưởng</span>
            <span>{customer.points % POINTS_PER_REWARD}/{POINTS_PER_REWARD} điểm</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-700"
              style={{ width: `${Math.max(progress * 100, 3)}%` }}
            />
          </div>
          <p className="text-white/40 text-xs font-dm">
            {pointsToNext === POINTS_PER_REWARD
              ? "Bạn có thể đổi thưởng ngay!"
              : `Còn ${pointsToNext} điểm nữa để nhận thưởng (tương đương ~${ordersToNext} đơn hàng)`}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Reward option ───────────────────────────────────────────────────────────

interface RewardOption {
  points: number;
  desc: string;
  rewardDesc: string;
  label: string;
}

const REWARDS: RewardOption[] = [
  { points: 10, desc: "Giảm 20.000đ", rewardDesc: "Giảm 20.000đ", label: "20K off" },
  { points: 15, desc: "Tặng 1 Trứng Ngâm Tương", rewardDesc: "Tặng Trứng Ngâm Tương Lòng Đào", label: "Free item" },
];

interface RedemptionSectionProps {
  customer: Customer;
  onRedeem: () => void;
}

function RedemptionSection({ customer, onRedeem }: RedemptionSectionProps) {
  const [selected, setSelected] = useState<RewardOption | null>(null);
  const [loading, setLoading] = useState(false);
  const [voucherMsg, setVoucherMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRedeem = (points: number) => customer.isVerified && customer.points >= points;

  const handleConfirm = async () => {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.post<{ voucherCode?: string; message?: string }>(
        "/api/customers/redeem",
        { customerId: customer.id, pointsUsed: selected.points, rewardDesc: selected.rewardDesc }
      );
      setVoucherMsg(`Báo mã ${result?.voucherCode ?? selected.rewardDesc} khi đặt hàng`);
      setSelected(null);
      onRedeem();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="font-mincho text-base text-foreground/80 flex items-center gap-2">
        <Gift size={16} className="text-primary" /> Đổi Điểm Thưởng
      </h3>

      {voucherMsg && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-green-600 text-sm font-dm flex items-start gap-2">
          <CheckCircle size={16} className="shrink-0 mt-0.5" />
          <span>{voucherMsg}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {REWARDS.map((r) => {
          const ok = canRedeem(r.points);
          return (
            <button
              key={r.rewardDesc}
              onClick={() => ok && setSelected(r)}
              disabled={!ok}
              className={cn(
                "rounded-lg border p-4 text-left transition-all",
                ok
                  ? "border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 cursor-pointer"
                  : "border-border/30 bg-muted/30 opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mincho text-sm font-semibold text-foreground">{r.desc}</p>
                  <p className="font-dm text-xs text-muted-foreground mt-0.5">{r.points} điểm</p>
                </div>
                <span className="font-dm text-[10px] uppercase tracking-wider bg-amber-500/20 text-amber-600 border border-amber-500/30 rounded px-1.5 py-0.5">
                  {r.label}
                </span>
              </div>
              {ok && (
                <p className="font-dm text-xs text-primary mt-2 flex items-center gap-1">
                  Đổi ngay <ChevronRight size={12} />
                </p>
              )}
              {!ok && (
                <p className="font-dm text-xs text-muted-foreground/60 mt-2">
                  Cần {r.points - customer.points} điểm nữa
                </p>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-destructive text-sm font-dm flex items-center gap-1">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-mincho">Xác nhận đổi thưởng</DialogTitle>
            <DialogDescription className="font-dm">
              Bạn muốn dùng <strong>{selected?.points} điểm</strong> để đổi{" "}
              <strong>{selected?.desc}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)} disabled={loading}>Hủy</Button>
            <Button onClick={handleConfirm} disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
              Xác nhận đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Order history ───────────────────────────────────────────────────────────

function OrderHistory({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground font-dm text-sm">
        Chưa có đơn hàng nào
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-mincho text-base text-foreground/80 flex items-center gap-2">
        <History size={16} className="text-primary" /> Lịch Sử Đơn Hàng
      </h3>
      <div className="space-y-2">
        {orders.map((order) => {
          const items = parseItems(order.items);
          return (
            <div key={order.id} className="rounded-lg border border-border/50 bg-card/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-dm text-xs text-muted-foreground">
                  #{order.id.slice(-6).toUpperCase()} · {timeAgo(order.createdAt)}
                </span>
                <span className={cn("text-xs font-dm border rounded-full px-2 py-0.5", STATUS_COLOR[order.status] ?? "")}>
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
              </div>
              <div className="text-sm font-dm text-foreground/80">
                {items.map((it) => `${it.name} x${it.qty}`).join(", ")}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-mincho text-foreground font-semibold">{formatPrice(order.totalAmount)}</span>
                {(order.pointsEarned ?? 0) > 0 && (
                  <span className="text-amber-500 text-xs font-dm flex items-center gap-0.5">
                    <Star size={10} fill="currentColor" /> +{order.pointsEarned} điểm
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Register form ───────────────────────────────────────────────────────────

interface RegisterFormProps {
  prefillPhone?: string;
  onSuccess: (customer: Customer) => void;
}

function RegisterForm({ prefillPhone, onSuccess }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(prefillPhone ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const customer = await api.post<Customer>("/api/customers/register", { name: name.trim(), phone: phone.trim() });
      onSuccess(customer);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra khi đăng ký");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-6 space-y-4">
      <div>
        <h3 className="font-mincho text-base font-semibold text-foreground">Chưa có tài khoản?</h3>
        <p className="font-dm text-sm text-muted-foreground mt-1">
          Đăng ký để tích điểm và nhận ưu đãi từ FUJIDON
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          placeholder="Tên của bạn"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="font-dm"
        />
        <Input
          placeholder="Số điện thoại"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="font-dm"
          type="tel"
        />
        {error && (
          <p className="text-destructive text-sm font-dm flex items-center gap-1">
            <AlertCircle size={14} /> {error}
          </p>
        )}
        <Button type="submit" disabled={loading || !name.trim() || !phone.trim()} className="w-full font-dm">
          {loading ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
          Đăng Ký Tích Điểm
        </Button>
      </form>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CustomerPortal() {
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setError(null);
    setNotFound(false);
    setCustomer(null);
    try {
      const data = await api.get<Customer>(`/api/customers/${encodeURIComponent(phone.trim())}`);
      setCustomer(data);
    } catch (e) {
      if (e instanceof Error && e.message.includes("404")) {
        setNotFound(true);
      } else {
        setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshCustomer = async () => {
    if (!customer) return;
    try {
      const data = await api.get<Customer>(`/api/customers/${encodeURIComponent(customer.phone)}`);
      setCustomer(data);
    } catch {
      // silent
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-foreground/95 backdrop-blur-sm border-b border-border/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary flex items-center justify-center rounded-sm">
              <span className="font-mincho text-primary-foreground text-xs font-bold">富</span>
            </div>
            <span className="font-mincho text-primary-foreground text-base font-semibold">Điểm Thưởng</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-lg space-y-6">
        {/* Hero */}
        <div className="text-center space-y-1">
          <div className="font-mincho text-3xl text-primary/30 mb-2">点数</div>
          <h1 className="font-mincho text-2xl font-bold text-foreground">Tra Cứu Điểm Thưởng</h1>
          <p className="font-dm text-sm text-muted-foreground">
            Nhập số điện thoại để xem điểm tích lũy và đổi ưu đãi
          </p>
        </div>

        {/* Lookup form */}
        <form onSubmit={handleLookup} className="flex gap-2">
          <div className="relative flex-1">
            <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="Nhập số điện thoại..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-9 font-dm"
            />
          </div>
          <Button type="submit" disabled={loading || !phone.trim()} className="font-dm shrink-0">
            {loading ? <Loader2 size={14} className="animate-spin" /> : "Tra cứu"}
          </Button>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 text-destructive text-sm font-dm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Not found → register CTA */}
        {notFound && (
          <RegisterForm prefillPhone={phone} onSuccess={(c) => { setCustomer(c); setNotFound(false); }} />
        )}

        {/* Customer found */}
        {customer !== null && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Name */}
            <div className="font-mincho text-xl font-semibold text-foreground">
              Xin chào, {customer.name}!
            </div>

            {/* Points card */}
            <PointsCard customer={customer} />

            {/* Redemption */}
            <RedemptionSection customer={customer} onRedeem={refreshCustomer} />

            {/* Order history */}
            {(customer.orders?.length ?? 0) > 0 && (
              <OrderHistory orders={customer.orders ?? []} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
