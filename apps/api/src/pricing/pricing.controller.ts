import { Controller, Get, Patch, Body, Param, UseGuards, Query } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { PricingService } from './pricing.service';

@Controller('pricing')
export class PricingController {
  constructor(private svc: PricingService) {}

  @Get('global')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  getGlobal(@Query() _q: any) {
    return this.svc.getGlobal();
  }

  @Patch('global')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  updateGlobal(@Body() body: any) {
    return this.svc.updateGlobal(body);
  }

  @Get('property/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  getProperty(@Param('id') id: string) {
    return this.svc.getProperty(id);
  }

  @Patch('property/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  updateProperty(@Param('id') id: string, @Body() body: any) {
    return this.svc.updateProperty(id, body);
  }
}