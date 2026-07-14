import { z } from 'zod';

const vehicleTypeEnum = z.enum([
  'SEDAN',
  'SUV',
  'MPV',
  'HATCHBACK',
  'MOTORCYCLE',
  'TRUCK',
]);

export const createVehicleSchema = z.object({
  name: z
    .string()
    .min(2, 'Nama kendaraan minimal 2 karakter')
    .max(100, 'Nama kendaraan maksimal 100 karakter'),

  plateNumber: z
    .string()
    .min(4, 'Nomor plat minimal 4 karakter')
    .max(20, 'Nomor plat maksimal 20 karakter'),

  type: vehicleTypeEnum.optional(),
});

export const updateVehicleSchema = z.object({
  name: z
    .string()
    .min(2, 'Nama kendaraan minimal 2 karakter')
    .max(100, 'Nama kendaraan maksimal 100 karakter')
    .optional(),

  plateNumber: z
    .string()
    .min(4, 'Nomor plat minimal 4 karakter')
    .max(20, 'Nomor plat maksimal 20 karakter')
    .optional(),

  type: vehicleTypeEnum.optional(),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;