import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const PHONE_RE = /^01[3-9]\d{8}$/;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Public-safe projection: never leak NID or password
  safe(user: any) {
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  }

  list() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  find(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true },
    });
  }

  async create(data: { name: string; email: string; phone: string; password: string; role?: string }) {
    if (!PHONE_RE.test(data.phone)) throw new ConflictException('Invalid Bangladeshi phone number');
    const exists = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (exists) throw new ConflictException('Phone already registered');
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: data.role || 'GUEST',
      },
    });
    return this.safe(user);
  }

  async updateRole(id: string, role: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({ where: { id }, data: { role } });
  }
}
