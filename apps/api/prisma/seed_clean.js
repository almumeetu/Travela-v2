const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Clean (demo only) - use try/catch for fresh DB
  try { await prisma.booking.deleteMany() } catch {}
  try { await prisma.pricingConfig.deleteMany() } catch {}
  try { await prisma.roomType.deleteMany() } catch {}
  try { await prisma.property.deleteMany() } catch {}
  try { await prisma.kyc.deleteMany() } catch {}
  try { await prisma.user.deleteMany() } catch {}

  // ---- Users ----
  const superAdmin = await prisma.user.create({
    data: {
      name: 'System Super Admin',
      email: 'superadmin@staybd.com',
      phone: '01700000001',
      password: 'demo1234',
      role: 'SUPER_ADMIN',
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'StayBd Admin',
      email: 'admin@staybd.com',
      phone: '01700000002',
      password: 'demo1234',
      role: 'ADMIN',
    },
  });

  const owner = await prisma.user.create({
    data: {
      name: 'Rahim Uddin',
      email: 'owner@staybd.com',
      phone: '01700000003',
      password: 'demo1234',
      role: 'OWNER',
    },
  });

  // Approved KYC guest (required to book)
  const guest = await prisma.user.create({
    data: {
      name: 'Karim Hossain',
      email: 'guest@staybd.com',
      phone: '01700000004',
      password: 'demo1234',
      role: 'GUEST',
      kyc: {
        create: {
          nidNumber: '19901234567890123',
          nidFullName: 'Karim Hossain',
          dob: new Date('1990-01-15'),
          address: 'Dhanmondi, Dhaka',
          documentUrl: 'https://demo.staybd/kyc/guest.pdf',
          status: 'APPROVED',
          reviewedBy: admin.id,
          reviewedAt: new Date(),
        },
      },
    },
  });

  const staff = await prisma.user.create({
    data: {
      name: 'Hotel Staff',
      email: 'staff@staybd.com',
      phone: '01700000005',
      password: 'demo1234',
      role: 'STAFF',
    },
  });

  // ---- Properties + Room Types ----
  const coxs = await prisma.property.create({
    data: {
      ownerId: owner.id,
      name: 'Cox Bayview Resort',
      description: 'Premium sea-view resort steps from Cox\'s Bazar beach.',
      location: 'Cox\'s Bazar',
      address: 'Marine Drive Road, Kolatoli',
      city: 'Cox\'s Bazar',
      type: 'RESORT',
      images: JSON.stringify(['https://picsum.photos/seed/coxs1/600/400']),
      amenities: JSON.stringify(['WiFi', 'Pool', 'Sea View', 'Breakfast']),
      rating: 4.8,
      pricingConfig: {
        create: {
          commissionType: 'PERCENT',
          commissionValue: 10,
          minPrice: 2000,
          maxPrice: 25000,
          maxDiscountPct: 20,
        },
      },
    },
  });

  const sylhet = await prisma.property.create({
    data: {
      ownerId: owner.id,
      name: 'Sylhet Tea Garden Villa',
      description: 'Serene villa surrounded by tea gardens in Srimangal.',
      location: 'Srimangal',
      address: 'Tea Estate Road, Srimangal',
      city: 'Sylhet',
      type: 'VILLA',
      images: JSON.stringify(['https://picsum.photos/seed/sylhet1/600/400']),
      amenities: JSON.stringify(['WiFi', 'Garden', 'Parking', 'Kitchen']),
      rating: 4.6,
      pricingConfig: {
        create: {
          commissionType: 'PERCENT',
          commissionValue: 12,
          minPrice: 1500,
          maxPrice: 15000,
          maxDiscountPct: 15,
        },
      },
    },
  });

  const dhaka = await prisma.property.create({
    data: {
      ownerId: owner.id,
      name: 'Dhaka City Apartment',
      description: 'Modern serviced apartment in Gulshan with city views.',
      location: 'Gulshan',
      address: 'Gulshan 2, Dhaka',
      city: 'Dhaka',
      type: 'APARTMENT',
      images: JSON.stringify(['https://picsum.photos/seed/dhaka1/600/400']),
      amenities: JSON.stringify(['WiFi', 'AC', 'Gym', 'Elevator']),
      rating: 4.4,
      pricingConfig: {
        create: {
          commissionType: 'FIXED',
          commissionValue: 500,
          minPrice: 2000,
          maxPrice: 20000,
          maxDiscountPct: 10,
        },
      },
    },
  });

  const bandarban = await prisma.property.create({
    data: {
      ownerId: owner.id,
      name: 'Bandarban Hill Retreat',
      description: 'Cozy retreat with mountain views in the Chittagong Hill Tracts.',
      location: 'Bandarban',
      address: 'Thanchi Road, Bandarban',
      city: 'Bandarban',
      type: 'HOUSE',
      images: JSON.stringify(['https://picsum.photos/seed/bandarban1/600/400']),
      amenities: JSON.stringify(['WiFi', 'Mountain View', 'Fireplace', 'Breakfast']),
      rating: 4.7,
      pricingConfig: {
        create: {
          commissionType: 'PERCENT',
          commissionValue: 10,
          minPrice: 1000,
          maxPrice: 12000,
          maxDiscountPct: 20,
        },
      },
    },
  });

  // Create room types for all properties
  await prisma.roomType.createMany({
    data: [
      // Cox's Bazar room types
      { propertyId: coxs.id, name: 'Deluxe Sea View', capacity: 2, basePrice: 6500, totalRooms: 6, availableRooms: 6 },
      { propertyId: coxs.id, name: 'Family Suite', capacity: 4, basePrice: 9500, totalRooms: 3, availableRooms: 3 },
      // Sylhet room types
      { propertyId: sylhet.id, name: 'Garden View Room', capacity: 3, basePrice: 4200, totalRooms: 4, availableRooms: 4 },
      { propertyId: sylhet.id, name: 'Tea View Suite', capacity: 5, basePrice: 7800, totalRooms: 2, availableRooms: 2 },
      // Dhaka room types
      { propertyId: dhaka.id, name: 'Studio Apartment', capacity: 2, basePrice: 3800, totalRooms: 5, availableRooms: 5 },
      { propertyId: dhaka.id, name: 'One-Bedroom Apartment', capacity: 3, basePrice: 5200, totalRooms: 3, availableRooms: 3 },
      // Bandarban room types
      { propertyId: bandarban.id, name: 'Hill View Room', capacity: 2, basePrice: 2900, totalRooms: 4, availableRooms: 4 },
    ],
  });

  // Now create bookings - need to reference room types by property
  // Get the room type IDs we just created
  const coxsRoomTypes = await prisma.roomType.findMany({
    where: { propertyId: coxs.id },
    select: { id: true, name: true },
  });
  const sylhetRoomTypes = await prisma.roomType.findMany({
    where: { propertyId: sylhet.id },
    select: { id: true, name: true },
  });
  const dhakaRoomTypes = await prisma.roomType.findMany({
    where: { propertyId: dhaka.id },
    select: { id: true, name: true },
  });
  const bandarbanRoomTypes = await prisma.roomType.findMany({
    where: { propertyId: bandarban.id },
    select: { id: true, name: true },
  });

  const today = new Date();
  const mk = (offsetDays) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    d.setHours(14, 0, 0, 0);
    return d;
  };

  await prisma.booking.createMany({
    data: [
      {
        bookingCode: 'STAY-2026-0001',
        guestId: guest.id,
        propertyId: coxs.id,
        roomTypeId: coxsRoomTypes.find(rt => rt.name === 'Deluxe Sea View').id,
        checkIn: mk(5),
        checkOut: mk(7),
        nights: 2,
        guests: 2,
        status: 'CONFIRMED',
        nightlyRate: 6500,
        subtotal: 13000,
        discount: 0,
        serviceFee: 1300,
        totalAmount: 14300,
      },
      {
        bookingCode: 'STAY-2026-0002',
        guestId: guest.id,
        propertyId: sylhet.id,
        roomTypeId: sylhetRoomTypes.find(rt => rt.name === 'Garden View Room').id,
        checkIn: mk(-10),
        checkOut: mk(-8),
        nights: 2,
        guests: 3,
        status: 'COMPLETED',
        nightlyRate: 4200,
        subtotal: 8400,
        discount: 840,
        serviceFee: 907,
        totalAmount: 8467,
      },
      {
        bookingCode: 'STAY-2026-0003',
        guestId: guest.id,
        propertyId: dhaka.id,
        roomTypeId: dhakaRoomTypes.find(rt => rt.name === 'Studio Apartment').id,
        checkIn: mk(15),
        checkOut: mk(18),
        nights: 3,
        guests: 2,
        status: 'PENDING',
        nightlyRate: 3800,
        subtotal: 11400,
        discount: 0,
        serviceFee: 500,
        totalAmount: 11900,
      },
    ],
  });

  console.log('✅ Seed complete:');
  console.log(`   Users: ${superAdmin.name}, ${admin.name}, ${owner.name}, ${guest.name} (KYC approved), ${staff.name}`);
  console.log(`   Properties: ${coxs.name}, ${sylhet.name}, ${dhaka.name}, ${bandarban.name}`);
  console.log('   Room types: 7  |  Sample bookings: 3');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());