import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter')
    .optional(),

  phone: z
    .string()
    .max(20, 'Nomor telepon maksimal 20 karakter')
    .optional(),

  birthdate: z
    .string()
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;