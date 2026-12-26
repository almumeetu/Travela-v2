import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const GlobalPricingConfigKey = 'global' as const;

@Injectable()
export class PricingService {
  constructor(private prisma: PrismaService) {}

  async getGlobal() {
    let cfg = await this.prisma.globalPricingConfig.findUnique({
      where: { id: GlobalPricingConfigKey },
    });
    if (!cfg) {
      // Create default if not exists
      cfg = await this.prisma.globalPricingConfig.create({
        data: { id: GlobalPricingConfigKey },
      });
    }
    return cfg;
  }

  async updateGlobal(data: {
    commissionType?: string;
    commissionValue?: number;
    minPrice?: number;
    maxPrice?: number;
    maxDiscountPct?: number;
    isActive?: boolean;
  }) {
    const cfg = await this.getGlobal();
    return this.prisma.globalPricingConfig.update({
      where: { id: GlobalPricingConfigKey },
      data: {
        commissionType: data.commissionType ?? cfg.commissionType,
        commissionValue: data.commissionValue ?? cfg.commissionValue,
        minPrice: data.minPrice ?? cfg.minPrice,
        maxPrice: data.maxPrice ?? cfg.maxPrice,
        maxDiscountPct: data.maxDiscountPct ?? cfg.maxDiscountPct,
        isActive: data.isActive ?? cfg.isActive,
      },
    });
  }

  async getProperty(id: string) {
    const cfg = await this.prisma.pricingConfig.findUnique({ where: { propertyId: id } });
    if (!cfg) {
      // Create default if not exists for this property
      return this.prisma.pricingConfig.create({
        data: { propertyId: id, commissionType: 'PERCENT', commissionValue: 10 },
      });
    }
    return cfg;
  }

  async updateProperty(id: string, data: {
    commissionType?: string;
    commissionValue?: number;
    minPrice?: number;
    maxPrice?: number;
    maxDiscountPct?: number;
    isActive?: boolean;
  }) {
    const cfg = await this.getProperty(id);
    return this.prisma.pricingConfig.update({
      where: { propertyId: id },
      data: {
        commissionType: data.commissionType ?? cfg.commissionType,
        commissionValue: data.commissionValue ?? cfg.commissionValue,
        minPrice: data.minPrice ?? cfg.minPrice,
        maxPrice: data.maxPrice ?? cfg.maxPrice,
        maxDiscountPct: data.maxDiscountPct ?? cfg.maxDiscountPct,
        isActive: data.isActive ?? cfg.isActive,
      },
    });
  }
}