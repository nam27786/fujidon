import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag, Users, Tag, RefreshCw, CheckCircle, XCircle, ChevronDown,
  ArrowLeft, Lock, Loader2, AlertCircle, Plus, ToggleLeft, ToggleRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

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
  customerName: string;
  customerPhone: string;
  items: string;
  address: string;
  bonusGift?: string;
  promoCode?: string;
  discount?: number;
  shippingFee: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "done";
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  points: number;
  isVerified: boolean;
  _count?: { orders: number };
}

interface Promo {
  id: string;
  code: string;
  type: "fixed" | "percent" | "free_item";
  value: number;
  freeItemName?: string;
  minOrderAmount?: number;
  usageLimit?: number;
  usageCount: number;
  expiresAt?: string;
  isActive: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatPrice = (n: number) => n.toLocaleString("vi-VN") + "đ";

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.floor(hours / 24)} ngày trước`;
};

const parseItems = (raw: string): OrderItem[] => {
  try { return JSON.parse(raw) as OrderItem[]; } catch { return []; }
};

const parseAddress = (raw: string): OrderAddress => {
  try { return JSON.parse(raw) as OrderAddress; } catch { return {}; }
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

const ADMIN_KEY = "fujidon2024";

// ─── Auth gate ────────────────────────────────────────────────────────────────

function AuthGate({ onAuth }: { onAuth: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value === ADMIN_KEY) {
      sessionStorage.setItem("adminKey", value);
      onAuth();
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0b09] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="font-mincho text-5xl text-primary/20 mb-2">富</div>
          <h1 className="font-mincho text-2xl text-white font-bold">Admin FUJIDON</h1>
          <p className="font-dm text-sm text-white/40">Nhập mật khẩu để tiếp tục</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="password"
              placeholder="Mật khẩu admin..."
              value={value}
              onChange={(e) => { setValue(e.target.value); setError(false); }}
              className={cn(
                "w-full bg-white/5 border rounded-md pl-9 pr-4 py-2.5 text-white placeholder-white/30 font-dm text-sm outline-none focus:ring-1 transition-all",
                error ? "border-red-500/60 focus:ring-red-500/30" : "border-white/10 focus:border-white/20 focus:ring-white/10"
              )}
            />
          </div>
          {error && (
            <p className="text-red-400 text-xs font-dm flex items-center gap-1">
              <XCircle size={12} /> Mật khẩu không đúng
            </p>
          )}
          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-dm text-sm py-2.5 rounded-md transition-colors"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Orders tab ───────────────────────────────────────────────────────────────

function OrdersTab({ adminKey }: { adminKey: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "done">("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const headers = { "x-admin-key": adminKey };

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await api.get<Order[]>(`/api/admin/orders?key=${adminKey}`, { headers });
      setOrders(data ?? []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void fetchOrders();
    const interval = setInterval(() => fetchOrders(true), 30000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleAction = async (id: string, action: "confirm" | "done") => {
    setActionLoading(id + action);
    try {
      await api.post(`/api/admin/orders/${id}/${action}`, {}, { headers });
      await fetchOrders(true);
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const FILTER_TABS: Array<{ key: "all" | "pending" | "confirmed" | "done"; label: string }> = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ xác nhận" },
    { key: "confirmed", label: "Đã xác nhận" },
    { key: "done", label: "Hoàn thành" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-white/40">
        <Loader2 size={20} className="animate-spin mr-2" /> Đang tải...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter + refresh */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              "font-dm text-xs px-3 py-1.5 rounded-full border transition-all",
              filter === tab.key
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-white/5 text-white/60 border-white/10 hover:border-white/20"
            )}
          >
            {tab.label}
            {tab.key !== "all" && (
              <span className="ml-1 text-white/40">
                ({orders.filter((o) => o.status === tab.key).length})
              </span>
            )}
          </button>
        ))}
        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="ml-auto font-dm text-xs text-white/40 hover:text-white/70 flex items-center gap-1 transition-colors"
        >
          <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Đang làm mới..." : "Làm mới"}
        </button>
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-white/30 font-dm text-sm">
          Không có đơn hàng nào
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const items = parseItems(order.items);
            const addr = parseAddress(order.address);
            const addrStr = [addr.streetNo, addr.street, addr.ward].filter(Boolean).join(", ");

            return (
              <div key={order.id} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-dm text-xs text-white/40">
                      #{order.id.slice(-6).toUpperCase()} · {timeAgo(order.createdAt)}
                    </div>
                    <div className="font-mincho text-sm text-white font-semibold">
                      {order.customerName}
                    </div>
                    <div className="font-dm text-xs text-white/50">{order.customerPhone}</div>
                  </div>
                  <span className={cn("text-xs font-dm border rounded-full px-2 py-0.5 shrink-0", STATUS_COLOR[order.status] ?? "")}>
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                </div>

                {/* Address */}
                {addrStr && (
                  <div className="text-xs font-dm text-white/40 bg-white/5 rounded-md px-3 py-2">
                    {addrStr}
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1">
                  {items.map((it, i) => (
                    <div key={i} className="flex justify-between text-sm font-dm text-white/70">
                      <span>{it.name} <span className="text-white/30">x{it.qty}</span></span>
                      <span className="text-white/50">{formatPrice(it.price * it.qty)}</span>
                    </div>
                  ))}
                </div>

                {/* Extras */}
                {order.bonusGift && (
                  <div className="text-xs font-dm text-amber-400 flex items-center gap-1">
                    <span className="text-amber-400/60">Quà tặng:</span> {order.bonusGift}
                  </div>
                )}
                {order.promoCode && (
                  <div className="text-xs font-dm text-green-400">
                    <span className="text-green-400/60">Mã KM:</span> {order.promoCode}
                    {order.discount ? ` — giảm ${formatPrice(order.discount)}` : ""}
                  </div>
                )}

                {/* Totals */}
                <div className="border-t border-white/10 pt-2 space-y-1">
                  <div className="flex justify-between text-xs font-dm text-white/40">
                    <span>Phí ship</span>
                    <span>{formatPrice(order.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-mincho font-bold text-white">
                    <span>Tổng cộng</span>
                    <span className="text-amber-400">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>

                {/* Actions */}
                {order.status === "pending" && (
                  <Button
                    size="sm"
                    onClick={() => handleAction(order.id, "confirm")}
                    disabled={actionLoading === order.id + "confirm"}
                    className="w-full font-dm text-xs"
                  >
                    {actionLoading === order.id + "confirm" ? <Loader2 size={12} className="animate-spin mr-1" /> : <CheckCircle size={12} className="mr-1" />}
                    Xác nhận đơn
                  </Button>
                )}
                {order.status === "confirmed" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAction(order.id, "done")}
                    disabled={actionLoading === order.id + "done"}
                    className="w-full font-dm text-xs border-green-500/30 text-green-400 hover:bg-green-500/10"
                  >
                    {actionLoading === order.id + "done" ? <Loader2 size={12} className="animate-spin mr-1" /> : <CheckCircle size={12} className="mr-1" />}
                    Hoàn thành
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Customers tab ────────────────────────────────────────────────────────────

function CustomersTab({ adminKey }: { adminKey: string }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyLoading, setVerifyLoading] = useState<string | null>(null);
  const headers = { "x-admin-key": adminKey };

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<Customer[]>(`/api/admin/customers?key=${adminKey}`, { headers });
      setCustomers(data ?? []);
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => { void fetchCustomers(); }, [fetchCustomers]);

  const handleVerify = async (id: string) => {
    setVerifyLoading(id);
    try {
      await api.post(`/api/admin/customers/${id}/verify`, {}, { headers });
      await fetchCustomers();
    } finally {
      setVerifyLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-white/40">
        <Loader2 size={20} className="animate-spin mr-2" /> Đang tải...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {customers.length === 0 ? (
        <div className="text-center py-12 text-white/30 font-dm text-sm">Chưa có khách hàng</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-dm min-w-[500px]">
            <thead>
              <tr className="border-b border-white/10 text-white/40 text-xs">
                <th className="text-left py-2 pr-4">Tên</th>
                <th className="text-left py-2 pr-4">Điện thoại</th>
                <th className="text-right py-2 pr-4">Điểm</th>
                <th className="text-right py-2 pr-4">Đơn hàng</th>
                <th className="text-right py-2">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {customers.map((c) => (
                <tr key={c.id} className="text-white/70 hover:bg-white/5 transition-colors">
                  <td className="py-3 pr-4 font-mincho text-white">{c.name}</td>
                  <td className="py-3 pr-4 text-white/50">{c.phone}</td>
                  <td className="py-3 pr-4 text-right">
                    <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full px-2 py-0.5 text-xs">
                      {c.points} điểm
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right text-white/50">
                    {c._count?.orders ?? 0}
                  </td>
                  <td className="py-3 text-right">
                    {c.isVerified ? (
                      <span className="text-xs text-green-400 flex items-center justify-end gap-1">
                        <CheckCircle size={12} /> Đã XN
                      </span>
                    ) : (
                      <button
                        onClick={() => handleVerify(c.id)}
                        disabled={verifyLoading === c.id}
                        className="text-xs bg-primary/20 text-primary border border-primary/30 rounded px-2 py-0.5 hover:bg-primary/30 transition-colors flex items-center gap-1 ml-auto"
                      >
                        {verifyLoading === c.id ? <Loader2 size={10} className="animate-spin" /> : null}
                        Xác nhận
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Promos tab ───────────────────────────────────────────────────────────────

interface PromoForm {
  code: string;
  type: "fixed" | "percent" | "free_item";
  value: string;
  freeItemName: string;
  minOrderAmount: string;
  usageLimit: string;
  expiresAt: string;
}

const emptyForm: PromoForm = {
  code: "",
  type: "fixed",
  value: "",
  freeItemName: "",
  minOrderAmount: "",
  usageLimit: "",
  expiresAt: "",
};

function PromosTab({ adminKey }: { adminKey: string }) {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<PromoForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const headers = { "x-admin-key": adminKey };

  const fetchPromos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<Promo[]>(`/api/admin/promos?key=${adminKey}`, { headers });
      setPromos(data ?? []);
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => { void fetchPromos(); }, [fetchPromos]);

  const handleToggle = async (id: string) => {
    setToggleLoading(id);
    try {
      await api.post(`/api/admin/promos/${id}/toggle`, {}, { headers });
      await fetchPromos();
    } finally {
      setToggleLoading(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.post("/api/admin/promos", {
        code: form.code.toUpperCase(),
        type: form.type,
        value: form.value ? Number(form.value) : 0,
        freeItemName: form.freeItemName || undefined,
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        expiresAt: form.expiresAt || undefined,
      }, { headers });
      setForm(emptyForm);
      setShowForm(false);
      await fetchPromos();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const TYPE_LABEL: Record<string, string> = {
    fixed: "Giảm cố định",
    percent: "Giảm %",
    free_item: "Tặng món",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-white/40">
        <Loader2 size={20} className="animate-spin mr-2" /> Đang tải...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="font-dm text-sm text-white/50">{promos.length} mã khuyến mãi</span>
        <button
          onClick={() => setShowForm(!showForm)}
          className="font-dm text-xs bg-primary/20 text-primary border border-primary/30 rounded-md px-3 py-1.5 hover:bg-primary/30 transition-colors flex items-center gap-1"
        >
          <Plus size={12} /> Tạo mã mới
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
          <h3 className="font-mincho text-sm text-white font-semibold">Tạo mã khuyến mãi</h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-dm text-xs text-white/40 mb-1 block">Mã KM *</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="VD: FUJI10K"
                required
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm placeholder-white/20 outline-none focus:border-white/20"
              />
            </div>
            <div>
              <label className="font-dm text-xs text-white/40 mb-1 block">Loại *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as PromoForm["type"] })}
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm outline-none focus:border-white/20"
              >
                <option value="fixed">Giảm cố định (VND)</option>
                <option value="percent">Giảm theo % </option>
                <option value="free_item">Tặng món</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {form.type !== "free_item" && (
              <div>
                <label className="font-dm text-xs text-white/40 mb-1 block">
                  Giá trị {form.type === "percent" ? "(%)" : "(VND)"}
                </label>
                <input
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={form.type === "percent" ? "VD: 10" : "VD: 20000"}
                  type="number"
                  className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm placeholder-white/20 outline-none focus:border-white/20"
                />
              </div>
            )}
            {form.type === "free_item" && (
              <div>
                <label className="font-dm text-xs text-white/40 mb-1 block">Tên món tặng</label>
                <input
                  value={form.freeItemName}
                  onChange={(e) => setForm({ ...form, freeItemName: e.target.value })}
                  placeholder="VD: Trứng ngâm tương"
                  className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm placeholder-white/20 outline-none focus:border-white/20"
                />
              </div>
            )}
            <div>
              <label className="font-dm text-xs text-white/40 mb-1 block">Đơn tối thiểu (VND)</label>
              <input
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                placeholder="VD: 100000"
                type="number"
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm placeholder-white/20 outline-none focus:border-white/20"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-dm text-xs text-white/40 mb-1 block">Giới hạn sử dụng</label>
              <input
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="Không giới hạn"
                type="number"
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm placeholder-white/20 outline-none focus:border-white/20"
              />
            </div>
            <div>
              <label className="font-dm text-xs text-white/40 mb-1 block">Hết hạn (tùy chọn)</label>
              <input
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white font-dm text-sm outline-none focus:border-white/20"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-xs font-dm flex items-center gap-1">
              <AlertCircle size={12} /> {error}
            </p>
          )}

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => { setShowForm(false); setForm(emptyForm); }}
              className="font-dm text-xs text-white/50 hover:text-white/80 px-3 py-1.5 border border-white/10 rounded-md transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="font-dm text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1"
            >
              {submitting ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
              Tạo mã
            </button>
          </div>
        </form>
      )}

      {/* Promo list */}
      {promos.length === 0 ? (
        <div className="text-center py-12 text-white/30 font-dm text-sm">Chưa có mã khuyến mãi</div>
      ) : (
        <div className="space-y-2">
          {promos.map((p) => (
            <div key={p.id} className={cn(
              "bg-white/5 border rounded-xl p-4 flex items-start justify-between gap-3 transition-opacity",
              p.isActive ? "border-white/10" : "border-white/5 opacity-50"
            )}>
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-dm text-sm font-bold text-white tracking-wider">{p.code}</span>
                  <span className="font-dm text-[10px] uppercase text-white/40 bg-white/5 rounded px-1.5 py-0.5">
                    {TYPE_LABEL[p.type] ?? p.type}
                  </span>
                  {p.isActive ? (
                    <span className="text-[10px] font-dm text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">Đang hoạt động</span>
                  ) : (
                    <span className="text-[10px] font-dm text-white/30 bg-white/5 border border-white/10 rounded-full px-2 py-0.5">Tắt</span>
                  )}
                </div>
                <div className="text-xs text-white/40 font-dm space-y-0.5">
                  {p.type === "fixed" && <div>Giảm {formatPrice(p.value)}</div>}
                  {p.type === "percent" && <div>Giảm {p.value}%</div>}
                  {p.type === "free_item" && <div>Tặng: {p.freeItemName}</div>}
                  {p.minOrderAmount ? <div>Đơn tối thiểu: {formatPrice(p.minOrderAmount)}</div> : null}
                  <div>Đã dùng: {p.usageCount}{p.usageLimit ? `/${p.usageLimit}` : ""} lần</div>
                  {p.expiresAt ? <div>Hết hạn: {new Date(p.expiresAt).toLocaleDateString("vi-VN")}</div> : null}
                </div>
              </div>
              <button
                onClick={() => handleToggle(p.id)}
                disabled={toggleLoading === p.id}
                className="text-white/40 hover:text-white/70 transition-colors shrink-0 mt-0.5"
              >
                {toggleLoading === p.id ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : p.isActive ? (
                  <ToggleRight size={20} className="text-green-400" />
                ) : (
                  <ToggleLeft size={20} />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Stats bar ────────────────────────────────────────────────────────────────

interface StatsBarProps {
  orders: Order[];
  customers: number;
  promos: number;
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

type Tab = "orders" | "customers" | "promos";

export default function AdminDashboard() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("adminKey") === ADMIN_KEY);
  const [tab, setTab] = useState<Tab>("orders");

  if (!authed) {
    return <AuthGate onAuth={() => setAuthed(true)} />;
  }

  const TABS: Array<{ key: Tab; label: string; icon: React.ReactNode }> = [
    { key: "orders", label: "Đơn Hàng", icon: <ShoppingBag size={14} /> },
    { key: "customers", label: "Khách Hàng", icon: <Users size={14} /> },
    { key: "promos", label: "Mã KM", icon: <Tag size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0d0b09] text-white">
      {/* Header */}
      <header className="bg-[#0d0b09]/95 backdrop-blur-sm border-b border-white/10 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary flex items-center justify-center rounded-sm">
                <span className="font-mincho text-primary-foreground text-xs font-bold">富</span>
              </div>
              <span className="font-mincho text-white text-base font-semibold">Admin Dashboard</span>
            </div>
          </div>
          <button
            onClick={() => { sessionStorage.removeItem("adminKey"); setAuthed(false); }}
            className="font-dm text-xs text-white/30 hover:text-white/60 transition-colors"
          >
            Đăng xuất
          </button>
        </div>

        {/* Tabs */}
        <div className="container mx-auto px-4 flex gap-1 pb-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "font-dm text-sm px-4 py-2.5 flex items-center gap-1.5 border-b-2 transition-all",
                tab === t.key
                  ? "border-primary text-white"
                  : "border-transparent text-white/40 hover:text-white/60"
              )}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {tab === "orders" && <OrdersTab adminKey={ADMIN_KEY} />}
        {tab === "customers" && <CustomersTab adminKey={ADMIN_KEY} />}
        {tab === "promos" && <PromosTab adminKey={ADMIN_KEY} />}
      </main>
    </div>
  );
}
