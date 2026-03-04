import { Hono } from "hono";
import { db } from "../db";

export const promosRouter = new Hono();

// Check promo code
promosRouter.get("/:code", async (c) => {
  const code = c.req.param("code").toUpperCase();
  const promo = await db.promoCode.findUnique({ where: { code } });
  if (!promo || !promo.isActive) return c.json({ error: { message: "Mã không hợp lệ hoặc đã hết hạn" } }, 404);
  if (promo.expiresAt && promo.expiresAt < new Date()) return c.json({ error: { message: "Mã đã hết hạn" } }, 400);
  if (promo.usageCount >= promo.usageLimit) return c.json({ error: { message: "Mã đã dùng hết lượt" } }, 400);

  return c.json({ data: promo });
});
