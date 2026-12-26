import { Controller, Get, Post, Body, Param, Patch, UseGuards, Query } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private svc: UsersService) {}

  @Post('register')
  register(@Body() body: any) {
    return this.svc.create(body);
  }

  @Get()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  find(@Param('id') id: string) {
    return this.svc.find(id);
  }

  @Patch(':id/role')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  role(@Param('id') id: string, @Body() body: { role: string }) {
    return this.svc.updateRole(id, body.role);
  }
}
