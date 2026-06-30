import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where:  { id },
      select: {
        id: true, email: true, role: true,
        fullName: true, phone: true,
        avatarUrl: true, lat: true, lng: true,
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async updateLocation(id: string, lat: number, lng: number) {
    return this.prisma.user.update({
      where: { id },
      data:  { lat, lng },
      select: { id: true, lat: true, lng: true },
    });
  }

  async updateFcmToken(id: string, fcmToken: string) {
    return this.prisma.user.update({
      where: { id },
      data:  { fcmToken },
      select: { id: true },
    });
  }

  async updateProfile(id: string, data: { fullName?: string; phone?: string; avatarUrl?: string }) {
    return this.prisma.user.update({
      where:  { id },
      data,
      select: {
        id: true, email: true, fullName: true,
        phone: true, avatarUrl: true,
      },
    });
  }
}