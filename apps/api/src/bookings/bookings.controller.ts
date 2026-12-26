import { Controller, Get, Post, Body, Param, UseGuards, Query, Patch } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BookingsService } from './bookings.service';

// Helper: request.user is set by JwtGuard
function userOf(req: any) {
  return req.user as { sub: string; role: string; name: string };
}

@Controller('bookings')
@UseGuards(JwtGuard, RolesGuard)
export class BookingsController {
  constructor(private svc: BookingsService) {}

  @Post()
  @Roles('GUEST')
  create(@Body() body: any, @Query() _q: any, @Query('guestId') guestId: string, @Query('userId') userId: string) {
    return this.svc.create(guestId || userId, body);
  }

  @Get('mine')
  @Roles('GUEST')
  mine(@Query('guestId') guestId: string) {
    return this.svc.listForGuest(guestId);
  }

  @Get('owner')
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  owner(@Query('ownerId') ownerId: string) {
    return this.svc.listForOwner(ownerId);
  }

  @Patch(':id/status')
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN', 'STAFF')
  status(@Param('id') id: string, @Body() body: { status: string }, @Query('role') role: string) {
    return this.svc.updateStatus(role, id, body.status);
  }
}
