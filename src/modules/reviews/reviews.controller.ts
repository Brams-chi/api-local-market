import {
  Controller, Post, Get, Body, Param, Query,
  UseGuards, DefaultValuePipe, ParseIntPipe,
} from '@nestjs/common';
import { ReviewsService }    from './reviews.service';
import { JwtAuthGuard }      from '../auth/guards/jwt.guard';
import { CurrentUser }       from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { CreateReviewDto, ReviewTargetType } from '../../shared';

@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private reviews: ReviewsService) {}

  @Post()
  create(
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(CreateReviewDto)) dto: CreateReviewDto,
  ) {
    return this.reviews.create(user.id, dto);
  }

  @Get(':targetType/:targetId')
  getForTarget(
    @Param('targetId')   targetId: string,
    @Param('targetType') targetType: ReviewTargetType,
  ) {
    return this.reviews.getForTarget(targetId, targetType);
  }
}