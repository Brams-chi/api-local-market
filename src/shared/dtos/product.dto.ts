import { z } from 'zod';

export const CreateProductDto = z.object({
  name:        z.string().min(2).max(100),
  description: z.string().max(500),
  price:       z.number().positive(),
  stock:       z.number().int().min(0),
  imageUrl:    z.string().url().optional(),
  isActive:    z.boolean().default(true),
});
export type CreateProductDto = z.infer<typeof CreateProductDto>;

export const UpdateProductDto = CreateProductDto.partial();
export type UpdateProductDto = z.infer<typeof UpdateProductDto>;

export const UpdateStockDto = z.object({
  delta: z.number().int(), // positivo = reposición, negativo = descuento
});
export type UpdateStockDto = z.infer<typeof UpdateStockDto>;