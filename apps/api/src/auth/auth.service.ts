import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'staybd-demo-secret-change-in-prod';
const PHONE_RE = /^01[3-9]\d{8}$/;

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  sign(user: { id: string; role: string; name: string }) {
    const token = jwt.sign({ sub: user.id, role: user.role, name: user.name }, SECRET, {
      expiresIn: '7d',
    });
    return { token, user };
  }

  verify(token: string) {
    try {
      return jwt.verify(token, SECRET) as { sub: string; role: string; name: string };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  // Demo login: phone + password (production: phone + OTP)
  async login(phone: string, password: string) {
    if (!PHONE_RE.test(phone)) throw new BadRequestException('Invalid Bangladeshi phone number');
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user || user.password !== password) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account disabled');
    return this.sign({ id: user.id, role: user.role, name: user.name });
  }
}
