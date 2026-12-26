import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KycService {
  constructor(private prisma: PrismaService) {}

  submit(userId: string, data: { nidNumber: string; nidFullName: string; dob?: string; address?: string; documentUrl?: string }) {
    return this.prisma.kyc.upsert({
      where: { userId },
      create: { userId, ...data, status: 'PENDING' },
      update: { ...data, status: 'PENDING' },
    });
  }

  myStatus(userId: string) {
    return this.prisma.kyc.findUnique({
      where: { userId },
      select: { id: true, status: true, nidFullName: true, reviewedAt: true, createdAt: true },
    });
  }

  // Reviewer-only: includes NID-sensitive fields. Never exposed to non-reviewers.
  list() {
    return this.prisma.kyc.findMany({
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async review(id: string, status: 'APPROVED' | 'REJECTED', reviewerId: string) {
    const kyc = await this.prisma.kyc.findUnique({ where: { id } });
    if (!kyc) throw new NotFoundException('KYC not found');
    return this.prisma.kyc.update({
      where: { id },
      data: { status, reviewedBy: reviewerId, reviewedAt: new Date() },
    });
  }
}
