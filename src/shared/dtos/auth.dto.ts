import { z } from 'zod';
import { UserRole } from '../enums';

// ─── Validador de RUT chileno (módulo 11) ──────────────────────────────────────
export function isValidRut(rut: string): boolean {
  const clean = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
  if (clean.length < 2) return false;

  const body = clean.slice(0, -1);
  const dv   = clean.slice(-1);

  if (!/^\d+$/.test(body)) return false;

  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = 11 - (sum % 11);
  const expectedDv = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);

  return dv === expectedDv;
}

export const RutSchema = z.string()
  .min(8, 'RUT muy corto')
  .max(12, 'RUT muy largo')
  .refine(isValidRut, { message: 'RUT inválido' });

// ─── Categorías de negocio (rubros) ────────────────────────────────────────────
export const BUSINESS_CATEGORIES = [
  'Frutas y verduras',
  'Panadería y pastelería',
  'Carnicería',
  'Almacén',
  'Restaurante',
  'Cafetería',
  'Ferretería',
  'Farmacia',
  'Otro',
] as const;

export const BusinessCategorySchema = z.enum(BUSINESS_CATEGORIES);
export type BusinessCategory = z.infer<typeof BusinessCategorySchema>;

// ─── Registro de comprador ─────────────────────────────────────────────────────
export const RegisterBuyerDto = z.object({
  email:     z.string().email(),
  password:  z.string().min(8).max(64),
  fullName:  z.string().min(2).max(100),
  rut:       RutSchema,
  birthDate: z.string().date(), // 'YYYY-MM-DD'
  phone:     z.string().min(8).max(15).optional(),
  address:   z.string().max(200).optional(),
  role:      z.literal(UserRole.BUYER),
});
export type RegisterBuyerDto = z.infer<typeof RegisterBuyerDto>;

// ─── Registro de negocio — extiende los datos personales del dueño ────────────
export const RegisterBusinessDto = z.object({
  // Datos del dueño (persona natural)
  email:     z.string().email(),
  password:  z.string().min(8).max(64),
  fullName:  z.string().min(2).max(100),
  rut:       RutSchema,
  birthDate: z.string().date(),
  phone:     z.string().min(8).max(15),
  role:      z.literal(UserRole.BUSINESS),

  // Datos del negocio (puede ser persona jurídica distinta)
  businessName: z.string().min(2).max(120),
  businessRut:  RutSchema,
  category:     BusinessCategorySchema,
  description:  z.string().min(10).max(1000),
  lat:          z.number().min(-90).max(90),
  lng:          z.number().min(-180).max(180),
}).refine(
  (data) => data.rut !== data.businessRut || true, // permite igual o distinto, ambos válidos
  { message: 'RUT del negocio inválido' },
);
export type RegisterBusinessDto = z.infer<typeof RegisterBusinessDto>;

// ─── Login (sin cambios) ───────────────────────────────────────────────────────
export const LoginDto = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof LoginDto>;

export const RefreshTokenDto = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshTokenDto = z.infer<typeof RefreshTokenDto>;