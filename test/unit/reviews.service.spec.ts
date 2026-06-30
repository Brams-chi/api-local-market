import { Test }          from '@nestjs/testing';
import { ReviewsService } from '../../src/modules/reviews/reviews.service';
import { PrismaService }  from '../../src/database/prisma.service';
import { NotificationsService } from '../../src/modules/notifications/notifications.service';
import { BadRequestException } from '@nestjs/common';
import { ReviewTargetType } from '../../src/shared';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let prisma:  any;

  beforeEach(async () => {
    prisma = {
      review:   { findUnique: jest.fn(), create: jest.fn(), findMany: jest.fn() },
      business: { findUnique: jest.fn() },
    };

    const module = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: PrismaService,        useValue: prisma },
        { provide: NotificationsService, useValue: { notify: jest.fn() } },
      ],
    }).compile();

    service = module.get(ReviewsService);
  });

  it('should throw BadRequestException on duplicate review', async () => {
    prisma.review.findUnique.mockResolvedValue({ id: 'existing' });

    await expect(service.create('user-1', {
      targetId: 'biz-1', targetType: ReviewTargetType.BUSINESS, rating: 5,
    })).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException on rating out of range', async () => {
    prisma.review.findUnique.mockResolvedValue(null);

    await expect(service.create('user-1', {
      targetId: 'biz-1', targetType: ReviewTargetType.BUSINESS, rating: 6,
    })).rejects.toThrow(BadRequestException);
  });

  it('should create review and return it', async () => {
    prisma.review.findUnique.mockResolvedValue(null);
    prisma.review.create.mockResolvedValue({ id: 'rev-1', rating: 5 });
    prisma.business.findUnique.mockResolvedValue({ id: 'biz-1', ownerId: 'owner-1' });

    const result = await service.create('user-1', {
      targetId: 'biz-1', targetType: ReviewTargetType.BUSINESS, rating: 5, comment: 'Excelente',
    });

    expect(result.id).toBe('rev-1');
  });

  it('should calculate avgRating correctly for getForTarget()', async () => {
    prisma.review.findMany.mockResolvedValue([
      { rating: 4 }, { rating: 5 }, { rating: 3 },
    ]);

    const result = await service.getForTarget('biz-1', ReviewTargetType.BUSINESS);
    expect(result.avgRating).toBe(4);
  });
});