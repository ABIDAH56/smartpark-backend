import prisma from '../config/prisma';
import { generateBookingCode } from '../utils/bookingCode';
import { generateQRCode, generateQRCodeData } from '../utils/qrcode';
import { CreateBookingInput, CancelBookingInput } from '../validators/booking.validator';

export const createBookingService = async (
  userId: string,
  input: CreateBookingInput
) => {
  // ── 1. Cek slot tersedia ──────────────────────────────────
  const slot = await prisma.parkingSlot.findFirst({
    where: { id: input.slotId, isActive: true },
    include: {
      floor: {
        include: {
          parkingLocation: true,
        },
      },
    },
  });

  if (!slot) throw new Error('Slot tidak ditemukan');
  if (slot.status !== 'AVAILABLE') throw new Error('Slot sudah tidak tersedia');

  // ── 2. Cek kendaraan milik user ───────────────────────────
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: input.vehicleId, userId, isActive: true },
  });

  if (!vehicle) throw new Error('Kendaraan tidak ditemukan');

  // ── 3. Cek user tidak punya active booking ────────────────
  const activeBooking = await prisma.booking.findFirst({
    where: {
      userId,
      status: { in: ['PENDING', 'RESERVED', 'ACTIVE'] },
    },
  });

  if (activeBooking) {
    throw new Error('Kamu masih memiliki booking yang aktif');
  }

  // ── 4. Hitung waktu & biaya ───────────────────────────────
  const arrivalTime    = new Date(input.arrivalTime);
  const departureTime  = new Date(arrivalTime);
  departureTime.setHours(departureTime.getHours() + input.durationHours);

  const pricePerHour = slot.floor.parkingLocation.pricePerHour;
  const totalAmount  = pricePerHour * input.durationHours;

  // ── 5. Generate booking code ──────────────────────────────
  const bookingCode = await generateBookingCode();

  // ── 6. Generate QR code ───────────────────────────────────
  const qrData    = generateQRCodeData(bookingCode);
  const qrCodeImg = await generateQRCode(qrData);

  // ── 7. Transaksi DB ───────────────────────────────────────
  const booking = await prisma.$transaction(async (tx) => {
    // Buat booking
    const newBooking = await tx.booking.create({
      data: {
        bookingCode,
        userId,
        vehicleId:     input.vehicleId,
        slotId:        input.slotId,
        status:        'PENDING',
        arrivalTime,
        departureTime,
        durationHours: input.durationHours,
        totalAmount,
        qrCodeData:    qrCodeImg,
      },
    });

    // Buat payment
    await tx.payment.create({
      data: {
        bookingId: newBooking.id,
        amount:    totalAmount,
        method:    input.paymentMethod,
        status:    'PENDING',
      },
    });

    // Update slot jadi RESERVED
    await tx.parkingSlot.update({
      where: { id: input.slotId },
      data:  { status: 'RESERVED' },
    });

    // Update available slots di floor
    await tx.parkingFloor.update({
      where: { id: slot.floorId },
      data:  { availableSlots: { decrement: 1 } },
    });

    // Update available slots di location
    await tx.parkingLocation.update({
      where: { id: slot.floor.parkingLocationId },
      data:  { availableSlots: { decrement: 1 } },
    });

    // Catat status history
    await tx.bookingStatusHistory.create({
      data: {
        bookingId: newBooking.id,
        status:    'PENDING',
        note:      'Booking dibuat',
      },
    });

    return newBooking;
  });

  // ── 8. Ambil booking lengkap ──────────────────────────────
  const fullBooking = await prisma.booking.findUnique({
    where: { id: booking.id },
    include: {
      vehicle: {
        select: { name: true, plateNumber: true, type: true },
      },
      slot: {
        include: {
          floor: {
            include: {
              parkingLocation: {
                select: { name: true, address: true, phone: true },
              },
            },
          },
        },
      },
      payment: {
        select: { id: true, amount: true, method: true, status: true },
      },
    },
  });

  return fullBooking;
};

export const getActiveBookingService = async (userId: string) => {
  const booking = await prisma.booking.findFirst({
    where: {
      userId,
      status: { in: ['RESERVED', 'ACTIVE'] },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      vehicle: {
        select: { name: true, plateNumber: true, type: true },
      },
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
      payment: {
        select: { status: true, method: true, paidAt: true },
      },
    },
  });

  return booking;
};

export const getUpcomingBookingsService = async (userId: string) => {
  const bookings = await prisma.booking.findMany({
    where: {
      userId,
      status: { in: ['PENDING', 'RESERVED'] },
    },
    orderBy: { arrivalTime: 'asc' },
    include: {
      vehicle: {
        select: { name: true, plateNumber: true },
      },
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
      payment: {
        select: { status: true, method: true },
      },
    },
  });

  return bookings;
};

export const getBookingHistoryService = async (userId: string) => {
  const bookings = await prisma.booking.findMany({
    where: {
      userId,
      status: { in: ['COMPLETED', 'CANCELLED', 'EXPIRED'] },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      vehicle: {
        select: { name: true, plateNumber: true },
      },
      slot: {
        include: {
          floor: {
            include: {
              parkingLocation: {
                select: { name: true },
              },
            },
          },
        },
      },
      payment: {
        select: { status: true, method: true, paidAt: true },
      },
    },
  });

  return bookings;
};

export const getBookingDetailService = async (
  userId: string,
  bookingId: string
) => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    include: {
      vehicle: true,
      slot: {
        include: {
          floor: {
            include: {
              parkingLocation: true,
            },
          },
        },
      },
      payment: true,
      statusHistory: {
        orderBy: { changedAt: 'asc' },
      },
    },
  });

  if (!booking) throw new Error('Booking tidak ditemukan');
  return booking;
};

export const cancelBookingService = async (
  userId: string,
  bookingId: string,
  input: CancelBookingInput
) => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    include: {
      slot: {
        include: { floor: true },
      },
    },
  });

  if (!booking) throw new Error('Booking tidak ditemukan');

  if (!['PENDING', 'RESERVED'].includes(booking.status)) {
    throw new Error('Booking tidak dapat dibatalkan');
  }

  await prisma.$transaction(async (tx) => {
    // Update status booking
    await tx.booking.update({
      where: { id: bookingId },
      data:  { status: 'CANCELLED' },
    });

    // Update status payment jadi REFUNDED jika sudah bayar
    const payment = await tx.payment.findUnique({
      where: { bookingId },
    });

    if (payment && payment.status === 'SUCCESS') {
      await tx.payment.update({
        where: { bookingId },
        data:  { status: 'REFUNDED' },
      });
    } else {
      await tx.payment.update({
        where: { bookingId },
        data:  { status: 'FAILED' },
      });
    }

    // Kembalikan slot jadi AVAILABLE
    await tx.parkingSlot.update({
      where: { id: booking.slotId },
      data:  { status: 'AVAILABLE' },
    });

    // Update available slots
    await tx.parkingFloor.update({
      where: { id: booking.slot.floorId },
      data:  { availableSlots: { increment: 1 } },
    });

    await tx.parkingLocation.update({
      where: { id: booking.slot.floor.parkingLocationId },
      data:  { availableSlots: { increment: 1 } },
    });

    // Catat history
    await tx.bookingStatusHistory.create({
      data: {
        bookingId,
        status: 'CANCELLED',
        note:   input.reason ?? 'Dibatalkan oleh user',
      },
    });
  });
};