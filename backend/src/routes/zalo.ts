import { Hono } from "hono";
import { env } from "../env";
import { PlaceOrderSchema } from "../types";
import { getValidAccessToken } from "../lib/zaloToken";

export const zaloRouter = new Hono();

function fmt(price: number): string {
  return price.toLocaleString("vi-VN") + "đ";
}

async function sendMsg(token: string, userId: string, text: string) {
  const res = await fetch("https://openapi.zalo.me/v2.0/oa/message", {
    method: "POST",
    headers: { "Content-Type": "application/json", access_token: token },
    body: JSON.stringify({ recipient: { user_id: userId }, message: { text } }),
  });
  return res.json() as Promise<{ error: number; message: string; data?: { message_id: string } }>;
}

zaloRouter.post("/order", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = PlaceOrderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: { message: "Dữ liệu không hợp lệ", code: "INVALID_INPUT" } }, 400);
  }
  const { customerName, customerPhone, note, items } = parsed.data;
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const lines = items.map((i) => {
    let line = "• " + i.name + " x" + i.quantity + " = " + fmt(i.price * i.quantity);
    if (i.itemNote) line += " (" + i.itemNote + ")";
    return line;
  });
  const msg = [
    "🍱 ĐƠN HÀNG MỚI — FUJIDON",
    "━━━━━━━━━━━━━━━━━━━━",
    "👤 Khách: " + customerName,
    "📞 SĐT: " + customerPhone,
    "━━━━━━━━━━━━━━━━━━━━",
    ...lines,
    "━━━━━━━━━━━━━━━━━━━━",
    "💰 TỔNG: " + fmt(total),
    ...(note ? ["📝 Ghi chú: " + note] : []),
    "",
    "⏰ Vui lòng xác nhận đơn hàng!",
  ].join("\n");

  const adminUserId = env.ZALO_ADMIN_USER_ID;
  if (!adminUserId) {
    console.log("[Zalo] ZALO_ADMIN_USER_ID chưa cấu hình, fallback");
    return c.json({ data: { success: false, fallback: true, orderText: msg } });
  }

  try {
    const token = await getValidAccessToken();
    const result = await sendMsg(token, adminUserId, msg);
    console.log("[Zalo] API response:", JSON.stringify(result));
    if (result.error !== 0) {
      console.error("[Zalo] Lỗi:", result.error, result.message);
      return c.json({ data: { success: false, fallback: true, orderText: msg, zaloError: result.error + ": " + result.message } });
    }
    console.log("[Zalo] Thành công, message_id:", result.data?.message_id);
    return c.json({ data: { success: true } });
  } catch (err) {
    console.error("[Zalo] Exception:", String(err));
    return c.json({ data: { success: false, fallback: true, orderText: msg } });
  }
});
