import { Hono } from "hono";
import { db } from "../db";
import { z } from "zod";

export const adminRouter = new Hono();

const ADMIN_KEY = process.env.ADMIN_KEY || "fujidon2024";

// Simple key auth middleware
adminRouter.use("*", async (c, next) => {
  const key = c.req.header("x-admin-key") || c.req.query("key");
  if (key !== ADMIN_KEY) return c.json({ error: { message: "Không có quyền truy cập" } }, 401);
  await next();
});

// List orders
adminRouter.get("/orders", async (c) => {
  const status = c.req.query("status");
  const orders = await db.order.findMany({
    where: status ? { status } : {},
    include: { customer: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return c.json({ data: orders });
});

// Confirm order and add points
adminRouter.post("/orders/:id/confirm", async (c) => {
  const id = c.req.param("id");
  const order = await db.order.findUnique({ where: { id }, include: { customer: true } });
  if (!order) return c.json({ error: { message: "Không tìm thấy đơn hàng" } }, 404);
  if (order.status !== "pending") return c.json({ error: { message: "Đơn đã xử lý" } }, 400);

  await db.order.update({ where: { id }, data: { status: "confirmed" } });

  // Add points if customer verified
  if (order.customer && order.customer.isVerified && order.pointsEarned > 0) {
    await db.customer.update({
      where: { id: order.customer.id },
      data: { points: { increment: order.pointsEarned } },
    });
  }

  return c.json({ data: { success: true } });
});

// Mark order done
adminRouter.post("/orders/:id/done", async (c) => {
  const id = c.req.param("id");
  await db.order.update({ where: { id }, data: { status: "done" } });
  return c.json({ data: { success: true } });
});

// List customers
adminRouter.get("/customers", async (c) => {
  const customers = await db.customer.findMany({
    include: { orders: { select: { id: true, total: true, status: true, createdAt: true } } },
    orderBy: { createdAt: "desc" },
  });
  return c.json({ data: customers });
});

// Verify customer
adminRouter.post("/customers/:id/verify", async (c) => {
  const id = c.req.param("id");
  const customer = await db.customer.update({ where: { id }, data: { isVerified: true } });
  return c.json({ data: customer });
});

// Create promo code
adminRouter.post("/promos", async (c) => {
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    code: z.string().min(3),
    type: z.enum(["fixed", "percent", "free_item"]),
    value: z.number().default(0),
    freeItem: z.string().optional(),
    minOrder: z.number().default(0),
    usageLimit: z.number().default(100),
    expiresAt: z.string().optional(),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return c.json({ error: { message: "Dữ liệu không hợp lệ" } }, 400);

  const promo = await db.promoCode.create({
    data: {
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      freeItem: parsed.data.freeItem ?? null,
    },
  });
  return c.json({ data: promo });
});

// List promos
adminRouter.get("/promos", async (c) => {
  const promos = await db.promoCode.findMany({ orderBy: { createdAt: "desc" } });
  return c.json({ data: promos });
});

// Toggle promo active
adminRouter.post("/promos/:id/toggle", async (c) => {
  const id = c.req.param("id");
  const promo = await db.promoCode.findUnique({ where: { id } });
  if (!promo) return c.json({ error: { message: "Không tìm thấy" } }, 404);
  const updated = await db.promoCode.update({ where: { id }, data: { isActive: !promo.isActive } });
  return c.json({ data: updated });
});
