import { Hono } from "hono";
import { db } from "../db";
import { RegisterCustomerSchema, RedeemPointsSchema } from "../types";

export const customersRouter = new Hono();

// Register new customer
customersRouter.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RegisterCustomerSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: { message: "Dữ liệu không hợp lệ" } }, 400);

  const { phone, name } = parsed.data;

  const existing = await db.customer.findUnique({ where: { phone } });
  if (existing) {
    return c.json({ data: { customer: existing, alreadyExists: true } });
  }

  const customer = await db.customer.create({ data: { phone, name } });
  return c.json({ data: { customer, alreadyExists: false } });
});

// Get customer info + order history
customersRouter.get("/:phone", async (c) => {
  const phone = c.req.param("phone");
  const customer = await db.customer.findUnique({
    where: { phone },
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!customer) return c.json({ error: { message: "Không tìm thấy khách hàng" } }, 404);
  return c.json({ data: customer });
});

// Redeem points
customersRouter.post("/redeem", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RedeemPointsSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: { message: "Dữ liệu không hợp lệ" } }, 400);

  const { phone, pointsUsed, rewardDesc } = parsed.data;
  const customer = await db.customer.findUnique({ where: { phone } });
  if (!customer) return c.json({ error: { message: "Không tìm thấy khách hàng" } }, 404);
  if (!customer.isVerified) return c.json({ error: { message: "Tài khoản chưa được xác nhận" } }, 403);
  if (customer.points < pointsUsed) return c.json({ error: { message: "Không đủ điểm" } }, 400);

  const [updatedCustomer, redemption] = await db.$transaction([
    db.customer.update({ where: { phone }, data: { points: { decrement: pointsUsed } } }),
    db.redemption.create({ data: { customerId: customer.id, pointsUsed, rewardDesc } }),
  ]);

  return c.json({ data: { customer: updatedCustomer, redemption } });
});
