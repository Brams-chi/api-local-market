import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SearchBusinessDto } from '../../shared';

export interface BusinessWithDistance {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  schedule: unknown;
  contact_info: unknown;
  orders_enabled: boolean;
  created_at: Date;
  distanceKm: number;
  avgRating: number;
  totalReviews: number;
}

@Injectable()
export class GeoService {
  constructor(private prisma: PrismaService) {}

  async searchBusinessesNearby(
    dto: SearchBusinessDto,
  ): Promise<{ data: BusinessWithDistance[]; total: number }> {
    const radiusMeters = dto.radiusKm * 1000;
    const offset = (dto.page - 1) * dto.limit;
    const query = dto.query?.trim() || null;

    const results = await this.prisma.$queryRawUnsafe<
      Array<BusinessWithDistance & { total_count: string | number }>
    >(
      `
      SELECT
        b.*,
        ST_Distance(
          ST_MakePoint(b.lng, b.lat)::geography,
          ST_MakePoint($1, $2)::geography
        ) / 1000.0 AS "distanceKm",
        COUNT(*) OVER () AS total_count,
        COALESCE(reviews_agg.avg_rating, 0) AS "avgRating",
        COALESCE(reviews_agg.total_reviews, 0) AS "totalReviews"
      FROM businesses b
      LEFT JOIN (
        SELECT
          target_id,
          AVG(rating)::float AS avg_rating,
          COUNT(*)::int AS total_reviews
        FROM reviews
        WHERE target_type = 'BUSINESS'
        GROUP BY target_id
      ) reviews_agg ON reviews_agg.target_id = b.id
      WHERE
        ST_DWithin(
          ST_MakePoint(b.lng, b.lat)::geography,
          ST_MakePoint($1, $2)::geography,
          $3
        )
        AND (
          $4::text IS NULL
          OR LOWER(b.name) LIKE LOWER('%' || $4 || '%')
          OR LOWER(b.category) LIKE LOWER('%' || $4 || '%')
          OR LOWER(b.description) LIKE LOWER('%' || $4 || '%')
        )
      ORDER BY "distanceKm" ASC
      LIMIT $5 OFFSET $6
      `,
      dto.lng,
      dto.lat,
      radiusMeters,
      query,
      dto.limit,
      offset,
    );

    const total = results.length > 0 ? Number(results[0].total_count) : 0;

    return {
      data: results.map(({ total_count: _tc, ...business }) => business),
      total,
    };
  }
}