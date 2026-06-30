import { z } from 'zod';

export const CreateOrderItemDto = z.object({
  productId: z.string().uuid(),
  quantity:  z.number().int().min(1).max(100),
});

export const CreateOrderDto = z.object({
  businessId: z.string().uuid(),
  items:      z.array(CreateOrderItemDto).min(1),
  pickupTime: z.string().datetime(), // ISO 8601
});
export type CreateOrderDto = z.infer<typeof CreateOrderDto>;

export const UpdateOrderStatusDto = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'READY', 'DELIVERED']),
});
export type UpdateOrderStatusDto = z.infer<typeof UpdateOrderStatusDto>;