import { Controller, Get, Post, Body, Param, UseGuards, Query, BadRequestException } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { PropertiesService } from './properties.service';

@Controller('properties')
export class PropertiesController {
  constructor(private svc: PropertiesService) {}

  @Get()
  list(@Query('status') status?: 'APPROVED' | 'PENDING' | 'REJECTED') {
    return this.svc.list(status);
  }

  @Get('mine')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  mine(@Query('ownerId') ownerId: string) {
    return this.svc.mine(ownerId);
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.svc.find(id);
  }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  create(@Body() body: any, @Query('ownerId') ownerId: string) {
    if (!body.name || !body.city) throw new BadRequestException('name and city are required');
    return this.svc.create(ownerId, body);
  }

  @Post(':id/rooms')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  addRoom(@Param('id') id: string, @Body() body: any, @Query('ownerId') ownerId: string) {
    if (!body.name || !body.basePrice) throw new BadRequestException('name and basePrice required');
    return this.svc.addRoomType(ownerId, id, body);
  }

  @Post('rooms/:roomId/availability')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  setAvail(@Param('roomId') roomId: string, @Body() body: { available: number }, @Query('ownerId') ownerId: string) {
    return this.svc.setAvailability(ownerId, roomId, Number(body.available));
  }

  @Post(':id/submit-for-approval')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN', 'SUPER_ADMIN')
  submitForApproval(@Param('id') id: string, @Query('ownerId') ownerId: string) {
    return this.svc.submitForApproval(ownerId, id);
  }
}
