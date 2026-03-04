import { z } from "zod";

export const OrderItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameJP: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  itemNote: z.string().optional().default(""),
});

export const AddressSchema = z.object({
  streetNo: z.string().min(1),
  street: z.string().min(1),
  ward: z.string().min(1),
});

export const PlaceOrderSchema = z.object({
  customerName: z.string().min(1),
  customerPhone: z.string().min(1),
  note: z.string().optional().default(""),
  address: AddressSchema,
  promoCode: z.string().optional().default(""),
  items: z.array(OrderItemSchema).min(1),
});

export const RegisterCustomerSchema = z.object({
  phone: z.string().min(9),
  name: z.string().min(1),
});

export const RedeemPointsSchema = z.object({
  phone: z.string().min(9),
  pointsUsed: z.number().int().positive(),
  rewardDesc: z.string().min(1),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;
export type PlaceOrderInput = z.infer<typeof PlaceOrderSchema>;
export type Address = z.infer<typeof AddressSchema>;
export type RegisterCustomerInput = z.infer<typeof RegisterCustomerSchema>;
