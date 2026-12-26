import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PropertiesModule } from './properties/properties.module';
import { BookingsModule } from './bookings/bookings.module';
import { KycModule } from './kyc/kyc.module';
import { PricingModule } from './pricing/pricing.module';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, PropertiesModule, BookingsModule, KycModule, PricingModule],
})
export class AppModule {}
