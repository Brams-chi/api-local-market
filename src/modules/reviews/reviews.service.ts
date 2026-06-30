import {
  Injectable, BadRequestException, NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateReviewDto, NotificationType, ReviewTargetType } from '../../shared';
import { APP_CONSTANTS } from '../../shared/constant';

@Injectable()
export class ReviewsService {
  constructor(
    private prisma:  PrismaService,
    private notifs:  NotificationsService,
  ) {}

  async create(reviewerId: string, dto: CreateReviewDto) {
    // Evita doble valoración
    const exists = await this.prisma.review.findUnique({
      where: { reviewerId_targetId_targetType: {
        reviewerId, targetId: dto.targetId, targetType: dto.targetType,
      }},
    });
    if (exists) throw new BadRequestException('Ya valoraste este destino');

    if (dto.rating < APP_CONSTANTS.MIN_RATING || dto.rating > APP_CONSTANTS.MAX_RATING)
      throw new BadRequestException(`Rating debe ser entre ${APP_CONSTANTS.MIN_RATING} y ${APP_CONSTANTS.MAX_RATING}`);

    const review = await this.prisma.review.create({
      data: {
        reviewerId,
        targetId:   dto.targetId,
        targetType: dto.targetType,
        rating:     dto.rating,
        comment:    dto.comment,
      },
    });

    // Notifica al destinatario
    let targetUserId: string | null = null;
    if (dto.targetType === ReviewTargetType.BUSINESS) {
      const biz = await this.prisma.business.findUnique({ where: { id: dto.targetId } });
      targetUserId = biz?.ownerId ?? null;
    } else {
      targetUserId = dto.targetId;
    }

    if (targetUserId) {
      await this.notifs.notify(
        targetUserId,
        NotificationType.NEW_REVIEW,
        { reviewId: review.id, rating: dto.rating },
        'Nueva valoración recibida',
        `Recibiste una valoración de ${dto.rating} estrellas`,
      );
    }

    return review;
  }

  async getForTarget(targetId: string, targetType: ReviewTargetType) {
    const reviews = await this.prisma.review.findMany({
      where: { targetId, targetType },
      orderBy: { createdAt: 'desc' },
    });

    const avg = reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

    return { reviews, avgRating: +avg.toFixed(2), total: reviews.length };
  }
}