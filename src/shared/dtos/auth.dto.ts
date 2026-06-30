import { z } from 'zod';
import { UserRole } from '../enums';

export const RegisterDto = z.object({
  email:    z.string().email(),
  password: z.string().min(8).max(64),
  fullName: z.string().min(2).max(100),
  phone:    z.string().optional(),
  role:     z.nativeEnum(UserRole),
});
export type RegisterDto = z.infer<typeof RegisterDto>;

export const LoginDto = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof LoginDto>;

export const RefreshTokenDto = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshTokenDto = z.infer<typeof RefreshTokenDto>;