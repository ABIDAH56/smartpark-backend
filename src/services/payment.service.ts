import prisma from '../config/prisma';

export const getPaymentDetailService = async (
  userId: string,
  bookingId: string
) => {
  const payment = await prisma.payment.findFirst({
    where: { bookingId },
    include: {
      booking: {
        where: { userId },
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
        },
      },
    },
  });

  if (!payment || !payment.booking) {
    throw new Error('Data pembayaran tidak ditemukan');
  }

  return payment;
};

export const paymentSuccessService = async (
  userId: string,
  bookingId: string
) => {
  // Verifikasi booking milik user
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    include: { payment: true },
  });

  if (!booking)          throw new Error('Booking tidak ditemukan');
  if (!booking.payment)  throw new Error('Data pembayaran tidak ditemukan');

  if (booking.payment.status !== 'PENDING') {
    throw new Error('Pembayaran sudah diproses sebelumnya');
  }

  await prisma.$transaction(async (tx) => {
    // Update payment jadi SUCCESS
    await tx.payment.update({
      where: { bookingId },
      data: {
        status: 'SUCCESS',
        paidAt: new Date(),
        transactionId: `TXN-${Date.now()}`,
      },
    });

    // Update booking jadi RESERVED
    await tx.booking.update({
      where: { id: bookingId },
      data:  { status: 'RESERVED' },
    });

    // Catat status history
    await tx.bookingStatusHistory.create({
      data: {
        bookingId,
        status: 'RESERVED',
        note:   'Pembayaran berhasil',
      },
    });

    // Buat notifikasi
    await tx.notification.create({
      data: {
        userId,
        title:   'Pembayaran Berhasil! 🎉',
        message: `Booking ${booking.bookingCode} telah dikonfirmasi. Selamat parkir!`,
        type:    'success',
      },
    });
  });

  // Return booking lengkap dengan QR code
  const updatedBooking = await prisma.booking.findUnique({
    where: { id: bookingId },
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
      payment: true,
    },
  });

  return updatedBooking;
};

export const paymentFailedService = async (
  userId: string,
  bookingId: string,
  reason?: string
) => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    include: {
      payment: true,
      slot: {
        include: { floor: true },
      },
    },
  });

  if (!booking)         throw new Error('Booking tidak ditemukan');
  if (!booking.payment) throw new Error('Data pembayaran tidak ditemukan');

  await prisma.$transaction(async (tx) => {
    // Update payment jadi FAILED
    await tx.payment.update({
      where: { bookingId },
      data: {
        status:       'FAILED',
        failedReason: reason ?? 'Pembayaran gagal',
      },
    });

    // Update booking jadi CANCELLED
    await tx.booking.update({
      where: { id: bookingId },
      data:  { status: 'CANCELLED' },
    });

    // Kembalikan slot
    await tx.parkingSlot.update({
      where: { id: booking.slotId },
      data:  { status: 'AVAILABLE' },
    });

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
        note:   reason ?? 'Pembayaran gagal',
      },
    });

    // Notifikasi
    await tx.notification.create({
      data: {
        userId,
        title:   'Pembayaran Gagal',
        message: `Pembayaran untuk booking ${booking.bookingCode} gagal. Silakan coba lagi.`,
        type:    'error',
      },
    });
  });
};