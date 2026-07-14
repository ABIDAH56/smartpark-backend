import { z } from 'zod';

export const createBookingSchema = z.object({
  slotId: z
    .string()
    .uuid('Format slot ID tidak valid'),

  vehicleId: z
    .string()
    .uuid('Format vehicle ID tidak valid'),

  arrivalTime: z
    .string()
    .datetime({
      message: 'Format waktu tidak valid (gunakan ISO 8601)',
    }),

  durationHours: z
    .number()
    .int('Durasi harus bilangan bulat')
    .min(1, 'Durasi minimal 1 jam')
    .max(24, 'Durasi maksimal 24 jam'),

  paymentMethod: z.enum([
    'QRIS',
    'DANA',
  ]),
});

export const cancelBookingSchema = z.object({
  reason: z
    .string()
    .max(255, 'Alasan maksimal 255 karakter')
    .optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;