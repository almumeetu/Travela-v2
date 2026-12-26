import { Controller, Get, Post, Patch, Body, Param, UseGuards, Query } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { KycService } from './kyc.service';

@Controller('kyc')
@UseGuards(JwtGuard, RolesGuard)
export class KycController {
  constructor(private svc: KycService) {}

  @Post('submit')
  @Roles('GUEST')
  submit(@Body() body: any, @Query('guestId') guestId: string) {
    return this.svc.submit(guestId, body);
  }

  @Get('me')
  @Roles('GUEST')
  me(@Query('guestId') guestId: string) {
    return this.svc.myStatus(guestId);
  }

  // NID-sensitive: ADMIN/SUPER_ADMIN only (hard requirement)
  @Get()
  @Roles('ADMIN', 'SUPER_ADMIN')
  list() {
    return this.svc.list();
  }

  @Patch(':id/review')
  @Roles('ADMIN', 'SUPER_ADMIN')
  review(@Param('id') id: string, @Body() body: { status: 'APPROVED' | 'REJECTED' }, @Query('adminId') adminId: string) {
    return this.svc.review(id, body.status, adminId);
  }
}
