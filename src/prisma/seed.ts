import { PrismaClient, VehicleType, SlotStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const hashedPassword = await bcrypt.hash('password', 12);

  const user = await prisma.user.upsert({
    where: { email: 'ceosmartpark@gmail.com' },
    update: {},
    create: {
      name: 'Bagas Aji Herlambang',
      email: 'ceosmartpark@gmail.com',
      password: hashedPassword,
      phone: '+62 (454) 726-0592',
      birthdate: '18/03/2024',
    },
  });
  console.log('✅ User created:', user.email);

  const vehiclesData = [
    { name: 'Toyota Avanza', plateNumber: 'B 1234 TKP', type: VehicleType.MPV },
    { name: 'Honda BR-V',    plateNumber: 'B 5678 XYZ', type: VehicleType.SUV },
    { name: 'Suzuki Ertiga', plateNumber: 'B 9012 MNO', type: VehicleType.MPV },
  ];

  for (const v of vehiclesData) {
    const existing = await prisma.vehicle.findFirst({
      where: { userId: user.id, plateNumber: v.plateNumber },
    });
    if (!existing) {
      await prisma.vehicle.create({ data: { userId: user.id, ...v } });
    }
  }
  console.log('✅ Vehicles created');

  const locations = [
    {
      name: 'DP Mall',
      address: 'Jl. Pemuda No. 118, Semarang',
      latitude: -6.9825,
      longitude: 110.4139,
      phone: '024-760-0001',
      rating: 4.5,
      pricePerHour: 10000,
      totalSlots: 150,
      availableSlots: 120,
    },
    {
      name: 'Paragon Mall',
      address: 'Jl. Gajah Mada No. 17, Semarang',
      latitude: -6.9864,
      longitude: 110.4148,
      phone: '024-760-0002',
      rating: 4.2,
      pricePerHour: 10000,
      totalSlots: 150,
      availableSlots: 120,
    },
    {
      name: 'Queen City Mall',
      address: 'Jl. Ahmad Yani No. 45, Semarang',
      latitude: -6.9901,
      longitude: 110.4205,
      phone: '024-760-0003',
      rating: 4.0,
      pricePerHour: 10000,
      totalSlots: 150,
      availableSlots: 120,
    },
    {
      name: 'The Park Mall',
      address: 'Jl. Pandanaran No. 32, Semarang',
      latitude: -6.9842,
      longitude: 110.4101,
      phone: '024-760-0004',
      rating: 4.5,
      pricePerHour: 10000,
      totalSlots: 150,
      availableSlots: 120,
    },
  ];

  for (const loc of locations) {
    const existing = await prisma.parkingLocation.findFirst({
      where: { name: loc.name },
    });

    const parkingLocation = existing
      ? existing
      : await prisma.parkingLocation.create({ data: loc });

    console.log('✅ Parking location:', parkingLocation.name);

    const floorNames = ['Floor 1', 'Floor 2', 'Floor 3', 'Floor 4', 'Floor 5'];

    for (let fi = 0; fi < floorNames.length; fi++) {
      const existingFloor = await prisma.parkingFloor.findFirst({
        where: { parkingLocationId: parkingLocation.id, floorNumber: fi + 1 },
      });

      const floor = existingFloor
        ? existingFloor
        : await prisma.parkingFloor.create({
            data: {
              parkingLocationId: parkingLocation.id,
              floorName: floorNames[fi],
              floorNumber: fi + 1,
              totalSlots: 30,
              availableSlots: 24,
            },
          });

      const slotDefs = [
        { code: `F${fi + 1}-12`,  status: SlotStatus.OCCUPIED  },
        { code: `F${fi + 1}-13`,  status: SlotStatus.AVAILABLE },
        { code: `F${fi + 1}-53`,  status: SlotStatus.AVAILABLE },
        { code: `F${fi + 1}-54`,  status: SlotStatus.AVAILABLE },
        { code: `F${fi + 1}-96`,  status: SlotStatus.AVAILABLE },
        { code: `F${fi + 1}-98`,  status: SlotStatus.AVAILABLE },
        { code: `F${fi + 1}-100`, status: SlotStatus.AVAILABLE },
      ];

      for (const slot of slotDefs) {
        const existingSlot = await prisma.parkingSlot.findFirst({
          where: { floorId: floor.id, slotCode: slot.code },
        });

        if (!existingSlot) {
          await prisma.parkingSlot.create({
            data: {
              floorId: floor.id,
              slotCode: slot.code,
              status: slot.status,
              pillarNumber: parseInt(slot.code.split('-')[1]) <= 54
                ? 'Pillar 12'
                : 'Pillar 13',
              walkDistance: '30m Walk',
            },
          });
        }
      }
    }
  }

  console.log('✅ Floors & slots created for all locations');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });