import { z } from 'zod';
import { ReviewTargetType } from '../enums';

export const CreateReviewDto = z.object({
  targetId:   z.string().uuid(),
  targetType: z.nativeEnum(ReviewTargetType),
  rating:     z.number().int().min(1).max(5),
  comment:    z.string().max(500).optional(),
});
export type CreateReviewDto = z.infer<typeof CreateReviewDto>;