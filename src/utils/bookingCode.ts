import prisma from '../config/prisma';

export const generateBookingCode = async (): Promise<string> => {
  const year = new Date().getFullYear();

  // Hitung total booking tahun ini
  const startOfYear = new Date(`${year}-01-01T00:00:00.000Z`);
  const endOfYear   = new Date(`${year}-12-31T23:59:59.999Z`);

  const count = await prisma.booking.count({
    where: {
      createdAt: {
        gte: startOfYear,
        lte: endOfYear,
      },
    },
  });

  // Format: SP-2026-0001
  const sequence = String(count + 1).padStart(4, '0');
  return `SP-${year}-${sequence}`;
};