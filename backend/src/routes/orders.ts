import { Hono } from "hono";
import { db } from "../db";
import { PlaceOrderSchema } from "../types";
import { getValidAccessToken } from "../lib/zaloToken";
import { env } from "../env";

export const ordersRouter = new Hono();

const GIFT_THRESHOLD = 260000;
const GIFT_ITEM = "Trứng Ngâm Tương Lòng Đào";
const POINTS_PER_ORDER = 1;

function fmt(n: number) {
  return n.toLocaleString("vi-VN") + "đ";
}

// Compute shipping fee based on ward (static table)
export function computeShipping(ward: string): number {
  // Inner wards (Quận 1, 3, 4, 5 area) = low rate
  const freeZone = [
    "Phường 1",
    "Phường 2",
    "Phường 3",
    "Phường 4",
    "Phường 5",
    "Phường 6",
    "Phường 7",
    "Phường 8",
    "Phường 9",
    "Phường 10",
    "Phường 11",
    "Phường 12",
    "Phường 13",
    "Phường 14",
    "Phường Bến Nghé",
    "Phường Bến Thành",
    "Phường Cô Giang",
    "Phường Cầu Kho",
    "Phường Cầu Ông Lãnh",
    "Phường Đa Kao",
    "Phường Nguyễn Cư Trinh",
    "Phường Nguyễn Thái Bình",
    "Phường Phạm Ngũ Lão",
    "Phường Tân Định",
  ];
  if (freeZone.includes(ward)) return 15000;
  return 25000;
}

async function sendZaloNotification(msg: string) {
  const adminUserId = env.ZALO_ADMIN_USER_ID;
  if (!adminUserId) return;
  try {
    const token = await getValidAccessToken();
    await fetch("https://openapi.zalo.me/v2.0/oa/message", {
      method: "POST",
      headers: { "Content-Type": "application/json", access_token: token },
      body: JSON.stringify({
        recipient: { user_id: adminUserId },
        message: { text: msg },
      }),
    });
  } catch (e) {
    console.error("[Orders] Zalo notify error:", e);
  }
}

ordersRouter.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = PlaceOrderSchema.safeParse(body);
  if (!parsed.success)
    return c.json(
      { error: { message: "Dữ liệu không hợp lệ", details: parsed.error.flatten() } },
      400
    );

  const { customerName, customerPhone, note, address, promoCode, items } = parsed.data;
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = computeShipping(address.ward);

  // Auto gift
  const bonusGift = subtotal >= GIFT_THRESHOLD ? GIFT_ITEM : null;

  // Promo
  let discount = 0;
  let promoFreeItem: string | null = null;
  if (promoCode) {
    const code = promoCode.toUpperCase();
    const promo = await db.promoCode.findUnique({ where: { code } });
    if (
      promo &&
      promo.isActive &&
      promo.usageCount < promo.usageLimit &&
      (!promo.expiresAt || promo.expiresAt > new Date()) &&
      subtotal >= promo.minOrder
    ) {
      if (promo.type === "fixed") discount = promo.value;
      else if (promo.type === "percent") discount = Math.round((subtotal * promo.value) / 100);
      else if (promo.type === "free_item") promoFreeItem = promo.freeItem;
      await db.promoCode.update({ where: { code }, data: { usageCount: { increment: 1 } } });
    }
  }

  const total = Math.max(0, subtotal - discount) + shippingFee;

  // Link to customer
  const customer = await db.customer.findUnique({ where: { phone: customerPhone } });

  const order = await db.order.create({
    data: {
      customerId: customer?.id ?? null,
      customerName,
      customerPhone,
      items: JSON.stringify(items),
      total,
      note,
      address: JSON.stringify(address),
      promoCode: promoCode || null,
      discount,
      bonusGift,
      shippingFee,
      pointsEarned: customer?.isVerified ? POINTS_PER_ORDER : 0,
      status: "pending",
    },
  });

  // Build Zalo message
  const lines = items.map((i) => {
    let line = `• ${i.name} x${i.quantity} = ${fmt(i.price * i.quantity)}`;
    if (i.itemNote) line += ` (${i.itemNote})`;
    return line;
  });
  const addrStr = `${address.streetNo} ${address.street}, ${address.ward}`;
  const msg = [
    "ĐƠNHÀNG MỚI — FUJIDON",
    "━━━━━━━━━━━━━━━━━━━━",
    `Khách: ${customerName}`,
    `SĐT: ${customerPhone}`,
    `Địa chỉ: ${addrStr}`,
    "━━━━━━━━━━━━━━━━━━━━",
    ...lines,
    ...(bonusGift ? [`Tặng: ${bonusGift}`] : []),
    ...(promoFreeItem ? [`KM tặng: ${promoFreeItem}`] : []),
    "━━━━━━━━━━━━━━━━━━━━",
    `Ship: ${fmt(shippingFee)}`,
    ...(discount > 0 ? [`Giảm giá: -${fmt(discount)}`] : []),
    `TỔNG: ${fmt(total)}`,
    ...(note ? [`Ghi chú: ${note}`] : []),
    "",
    `Mã đơn: ${order.id.slice(-6).toUpperCase()}`,
    "Vui lòng xác nhận đơn hàng!",
  ].join("\n");

  await sendZaloNotification(msg);

  return c.json({
    data: { success: true, orderId: order.id, shippingFee, discount, bonusGift, total },
  });
});
