// src/modules/notifications/notifications.service.ts

import { Injectable }    from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PushProvider }  from './push.provider';
import { NotificationType } from '../../shared';

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private push:   PushProvider,
  ) {}

  async notify(
    userId:  string,
    type:    NotificationType,
    payload: Record<string, string | number | boolean | null>, // ← tipo compatible con Prisma Json
    title:   string,
    body:    string,
  ) {
    await this.prisma.notification.create({
      data: {
        userId,
        type,
        payload: payload as object, // ← cast seguro para Prisma
      },
    });

    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { fcmToken: true },
    });

    if (user?.fcmToken) {
      await this.push.sendToToken(
        user.fcmToken,
        title,
        body,
        Object.fromEntries(
          Object.entries(payload).map(([k, v]) => [k, String(v)])
        ),
      );
    }
  }

  async getForUser(userId: string, page = 1, limit = 20) {
    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where:   { userId },
        orderBy: { createdAt: 'desc' },
        skip:    (page - 1) * limit,
        take:    limit,
      }),
      this.prisma.notification.count({ where: { userId } }),
    ]);
    return { data, total, page, limit };
  }

  async markRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data:  { read: true },
    });
  }
}