import prisma from '../config/prisma';

export const getAllParkingLocationsService = async () => {
  const locations = await prisma.parkingLocation.findMany({
    where:   { isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id:             true,
      name:           true,
      address:        true,
      city:           true,
      latitude:       true,
      longitude:      true,
      phone:          true,
      image:          true,
      rating:         true,
      pricePerHour:   true,
      openTime:       true,
      closeTime:      true,
      totalSlots:     true,
      availableSlots: true,
    },
  });

  return locations;
};

export const searchParkingService = async (query: string) => {
  const locations = await prisma.parkingLocation.findMany({
    where: {
      isActive: true,
      OR: [
        { name:    { contains: query } },
        { address: { contains: query } },
        { city:    { contains: query } },
      ],
    },
    select: {
      id:             true,
      name:           true,
      address:        true,
      city:           true,
      latitude:       true,
      longitude:      true,
      rating:         true,
      pricePerHour:   true,
      openTime:       true,
      closeTime:      true,
      totalSlots:     true,
      availableSlots: true,
    },
  });

  return locations;
};

export const getParkingDetailService = async (locationId: string) => {
  const location = await prisma.parkingLocation.findFirst({
    where: { id: locationId, isActive: true },
    include: {
      floors: {
        where:   { isActive: true },
        orderBy: { floorNumber: 'asc' },
        select: {
          id:             true,
          floorName:      true,
          floorNumber:    true,
          totalSlots:     true,
          availableSlots: true,
        },
      },
    },
  });

  if (!location) throw new Error('Lokasi parkir tidak ditemukan');
  return location;
};

export const getFloorsByLocationService = async (locationId: string) => {
  const location = await prisma.parkingLocation.findFirst({
    where: { id: locationId, isActive: true },
  });

  if (!location) throw new Error('Lokasi parkir tidak ditemukan');

  const floors = await prisma.parkingFloor.findMany({
    where:   { parkingLocationId: locationId, isActive: true },
    orderBy: { floorNumber: 'asc' },
  });

  return floors;
};

export const getAvailableSlotsService = async (floorId: string) => {
  const floor = await prisma.parkingFloor.findFirst({
    where: { id: floorId, isActive: true },
    include: {
      parkingLocation: {
        select: { name: true, pricePerHour: true },
      },
    },
  });

  if (!floor) throw new Error('Lantai tidak ditemukan');

  const slots = await prisma.parkingSlot.findMany({
    where: {
      floorId,
      isActive: true,
    },
    orderBy: { slotCode: 'asc' },
  });

  return {
    floor: {
      id:          floor.id,
      floorName:   floor.floorName,
      floorNumber: floor.floorNumber,
      location:    floor.parkingLocation,
    },
    slots,
  };
};

export const getDashboardService = async (userId: string) => {
  // Total available slots semua lokasi
  const totalAvailable = await prisma.parkingSlot.count({
    where: { status: 'AVAILABLE', isActive: true },
  });

  // Nearby parking (semua lokasi aktif)
  const nearbyParking = await prisma.parkingLocation.findMany({
    where:   { isActive: true },
    take:    4,
    orderBy: { rating: 'desc' },
    select: {
      id:             true,
      name:           true,
      address:        true,
      rating:         true,
      pricePerHour:   true,
      availableSlots: true,
      openTime:       true,
      closeTime:      true,
    },
  });

  // Active booking user
  const activeBooking = await prisma.booking.findFirst({
    where: {
      userId,
      status: { in: ['RESERVED', 'ACTIVE'] },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      slot: {
        include: {
          floor: {
            include: {
              parkingLocation: {
                select: { name: true, address: true },
              },
            },
          },
        },
      },
      vehicle: {
        select: { name: true, plateNumber: true },
      },
      payment: {
        select: { status: true, method: true },
      },
    },
  });

  return {
    totalAvailableSlots: totalAvailable,
    nearbyParking,
    activeBooking,
  };
};