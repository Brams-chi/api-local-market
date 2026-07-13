// src/shared/dtos/business.dto.ts

import { z } from 'zod';
import { RutSchema, BusinessCategorySchema } from './auth.dto';

const ScheduleDaySchema = z.object({
  open:   z.string().regex(/^\d{2}:\d{2}$/),
  close:  z.string().regex(/^\d{2}:\d{2}$/),
  closed: z.boolean(),
});

export const CreateBusinessDto = z.object({
  name:          z.string().min(2).max(120),
  businessRut:   RutSchema,
  category:      BusinessCategorySchema,
  description:   z.string().min(10).max(1000),
  history:       z.string().max(2000).optional(),
  lat:           z.number().min(-90).max(90),
  lng:           z.number().min(-180).max(180),
  schedule:      z.record(ScheduleDaySchema),
  contactInfo:   z.object({
    phone:     z.string().optional(),
    whatsapp:  z.string().optional(),
    instagram: z.string().optional(),
    website:   z.string().url().optional(),
  }),
  ordersEnabled: z.boolean().default(false),
});
export type CreateBusinessDto = z.infer<typeof CreateBusinessDto>;

export const UpdateBusinessDto = CreateBusinessDto.partial();
export type UpdateBusinessDto = z.infer<typeof UpdateBusinessDto>;

export const SearchBusinessDto = z.object({
  lat:         z.number(),
  lng:         z.number(),
  radiusKm:    z.number().min(0.5).max(50).default(5),
  query:       z.string().optional(),
  page:        z.number().int().min(1).default(1),
  limit:       z.number().int().min(1).max(50).default(20),
});
export type SearchBusinessDto = z.infer<typeof SearchBusinessDto>;