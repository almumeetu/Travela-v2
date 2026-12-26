import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const STATUS_WORKFLOW = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] as const;

type StatusStep = (typeof STATUS_WORKFLOW)[number];

const isValidTransition = (from: StatusStep | null, to: StatusStep): boolean => {
  const transitions: Record<StatusStep, StatusStep[]> = {
    DRAFT: ['SUBMITTED', 'REJECTED'],
    SUBMITTED: ['APPROVED', 'REJECTED'],
    APPROVED: [],
    REJECTED: ['SUBMITTED'],
  };
  if (from === null) return to === 'SUBMITTED';
  return transitions[from].includes(to);
};

const roomInclude = { roomTypes: true, pricingConfig: true } as const;

const parseJson = <T = any>(v: string | null | undefined, fallback: T): T => {
  if (!v) return fallback;
  try { return JSON.parse(v) as T; } catch { return fallback; }
};

const serialize = (p: any) => ({
  ...p,
  amenities: parseJson(p.amenities, []),
  images: parseJson(p.images, []),
});

@Injectable()
export class PropertiesService {
  constructor(private prisma: PrismaService) {}

  async list(status?: 'APPROVED' | 'PENDING' | 'REJECTED') {
    const where = status ? { status, isPublished: status !== 'PENDING' } : { isPublished: true };
    const props = await this.prisma.property.findMany({
      where,
      include: roomInclude,
      orderBy: { rating: 'desc' },
    });
    return props.map(serialize);
  }

  async find(id: string) {
    const prop = await this.prisma.property.findUnique({ where: { id }, include: roomInclude });
    return prop ? serialize(prop) : null;
  }

  async create(ownerId: string, data: any) {
    const property = await this.prisma.property.create({
      data: {
        ownerId,
        name: data.name,
        description: data.description,
        location: data.location,
        address: data.address,
        city: data.city,
        type: data.type || 'APARTMENT',
        status: 'DRAFT',
        images: JSON.stringify(data.images || []),
        amenities: JSON.stringify(data.amenities || []),
      },
      include: roomInclude,
    });
    return serialize(property);
  }

  async submitForApproval(ownerId: string, propertyId: string) {
    const prop = await this.prisma.property.findUnique({ where: { id: propertyId } });
    if (!prop) throw new NotFoundException('Property not found');
    if (prop.ownerId !== ownerId) throw new ForbiddenException('Not your property');
    if (prop.status !== 'DRAFT') throw new BadRequestException('Only DRAFT properties can be submitted');

    return this.prisma.property.update({
      where: { id: propertyId },
      data: { status: 'SUBMITTED' },
    });
  }

  async mine(ownerId: string) {
    const props = await this.prisma.property.findMany({
      where: { ownerId },
      include: roomInclude,
      orderBy: { createdAt: 'desc' },
    });
    return props.map(serialize);
  }

  async addRoomType(ownerId: string, propertyId: string, data: any) {
    const prop = await this.prisma.property.findUnique({ where: { id: propertyId } });
    if (!prop) throw new NotFoundException('Property not found');
    if (prop.ownerId !== ownerId) throw new ForbiddenException('Not your property');
    return this.prisma.roomType.create({
      data: {
        propertyId,
        name: data.name,
        description: data.description,
        capacity: data.capacity || 2,
        basePrice: data.basePrice,
        totalRooms: data.totalRooms || 1,
        availableRooms: data.totalRooms || 1,
      },
    });
  }

  async setAvailability(ownerId: string, roomTypeId: string, available: number) {
    const rt = await this.prisma.roomType.findUnique({ where: { id: roomTypeId }, include: { property: true } });
    if (!rt) throw new NotFoundException('Room type not found');
    if (rt.property.ownerId !== ownerId) throw new ForbiddenException('Not your property');
    return this.prisma.roomType.update({
      where: { id: roomTypeId },
      data: { availableRooms: Math.max(0, Math.min(available, rt.totalRooms)) },
    });
  }
}