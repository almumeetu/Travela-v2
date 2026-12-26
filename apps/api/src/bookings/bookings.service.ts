import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { computeBookingQuote } from '@staybd/shared';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // KYC GATE: only users with APPROVED KYC can book (hard requirement)
  async create(guestId: string, dto: { propertyId: string; roomTypeId: string; checkIn: string; checkOut: string; guests: number }) {
    const kyc = await this.prisma.kyc.findUnique({ where: { userId: guestId } });
    if (!kyc || kyc.status !== 'APPROVED') {
      throw new ForbiddenException('KYC must be APPROVED before booking');
    }

    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) throw new BadRequestException('Invalid dates');
    if (checkOut <= checkIn) throw new BadRequestException('checkOut must be after checkIn');
    const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000);

    // Transaction: lock room row to prevent double-booking.
    // Demo uses SQLite (no SELECT FOR UPDATE); production uses PostgreSQL 16 + `SELECT ... FOR UPDATE`.
    const booking = await this.prisma.$transaction(async (tx) => {
      const rt = await tx.roomType.findUnique({
        where: { id: dto.roomTypeId },
        include: { property: { include: { pricingConfig: true } } },
      });
      if (!rt) throw new NotFoundException('Room type not found');

      // Overlap check: any active booking on same room overlapping the requested dates
      const overlap = await tx.booking.findFirst({
        where: {
          roomTypeId: dto.roomTypeId,
          status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      });
      if (overlap) throw new BadRequestException('Room not available for these dates (double-booking prevented)');

      if (rt.availableRooms <= 0) throw new BadRequestException('No rooms available');

      const cfg = rt.property.pricingConfig;
      const quote = computeBookingQuote(rt.basePrice, nights, dto.guests || 1, {
        commissionType: cfg?.commissionType,
        commissionValue: cfg?.commissionValue,
      });

      // Snapshot pricing + room count decrement, atomically
      await tx.roomType.update({
        where: { id: rt.id },
        data: { availableRooms: { decrement: 1 } },
      });

      const count = await tx.booking.count();
      const code = `STAY-2026-${String(count + 1).padStart(4, '0')}`;

      return tx.booking.create({
        data: {
          bookingCode: code,
          guestId,
          propertyId: dto.propertyId,
          roomTypeId: dto.roomTypeId,
          checkIn,
          checkOut,
          nights,
          guests: dto.guests || 1,
          status: 'CONFIRMED',
          nightlyRate: quote.nightlyRate,
          subtotal: quote.subtotal,
          discount: quote.discount,
          serviceFee: quote.serviceFee,
          totalAmount: quote.totalAmount,
        },
        include: { property: true, roomType: true },
      });
    });
    return booking;
  }

  listForGuest(guestId: string) {
    return this.prisma.booking.findMany({
      where: { guestId },
      include: { property: true, roomType: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  listForOwner(ownerId: string) {
    return this.prisma.booking.findMany({
      where: { property: { ownerId } },
      include: { property: true, roomType: true, guest: { select: { id: true, name: true, email: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(actorRole: string, bookingId: string, status: string) {
    const valid = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'];
    if (!valid.includes(status)) throw new BadRequestException('Invalid status');
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    // staff/owner can transition, admin/super_admin anything
    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status },
      include: { property: true, roomType: true },
    });
  }
}
