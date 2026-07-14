import prisma from '../config/prisma';
import { CreateVehicleInput, UpdateVehicleInput } from '../validators/vehicle.validator';

export const getMyVehiclesService = async (userId: string) => {
  const vehicles = await prisma.vehicle.findMany({
    where:   { userId, isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return vehicles;
};

export const createVehicleService = async (
  userId: string,
  input: CreateVehicleInput
) => {
  // Cek plat nomor duplikat untuk user ini
  const existing = await prisma.vehicle.findFirst({
    where: {
      userId,
      plateNumber: input.plateNumber,
      isActive:    true,
    },
  });

  if (existing) {
    throw new Error('Nomor plat sudah terdaftar');
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      userId,
      name:        input.name,
      plateNumber: input.plateNumber,
      type:        input.type ?? 'MPV',
    },
  });

  return vehicle;
};

export const updateVehicleService = async (
  userId: string,
  vehicleId: string,
  input: UpdateVehicleInput
) => {
  // Pastikan vehicle milik user ini
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: vehicleId, userId, isActive: true },
  });

  if (!vehicle) {
    throw new Error('Kendaraan tidak ditemukan');
  }

  // Cek plat nomor duplikat jika diubah
  if (input.plateNumber && input.plateNumber !== vehicle.plateNumber) {
    const existing = await prisma.vehicle.findFirst({
      where: {
        userId,
        plateNumber: input.plateNumber,
        isActive:    true,
        NOT: { id: vehicleId },
      },
    });

    if (existing) {
      throw new Error('Nomor plat sudah terdaftar');
    }
  }

  const updated = await prisma.vehicle.update({
    where: { id: vehicleId },
    data: {
      name:        input.name,
      plateNumber: input.plateNumber,
      type:        input.type,
    },
  });

  return updated;
};

export const deleteVehicleService = async (
  userId: string,
  vehicleId: string
) => {
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: vehicleId, userId, isActive: true },
  });

  if (!vehicle) {
    throw new Error('Kendaraan tidak ditemukan');
  }

  // Soft delete
  await prisma.vehicle.update({
    where: { id: vehicleId },
    data:  { isActive: false },
  });
};