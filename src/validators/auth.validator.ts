import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'Nama wajib diisi')
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter'),

  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid'),

  password: z
    .string()
    .min(1, 'Password wajib diisi')
    .min(6, 'Password minimal 6 karakter')
    .max(100, 'Password maksimal 100 karakter'),

  phone: z
    .string()
    .optional(),

  birthdate: z
    .string()
    .optional(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid'),

  password: z
    .string()
    .min(1, 'Password wajib diisi'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .min(1, 'Refresh token wajib diisi'),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Password lama wajib diisi'),

  newPassword: z
    .string()
    .min(1, 'Password baru wajib diisi')
    .min(6, 'Password baru minimal 6 karakter')
    .max(100, 'Password baru maksimal 100 karakter'),

  confirmPassword: z
    .string()
    .min(1, 'Konfirmasi password wajib diisi'),
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  }
);

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;