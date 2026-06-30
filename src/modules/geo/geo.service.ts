// src/modules/geo/geo.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SearchBusinessDto } from '../../shared';

export interface BusinessWithDistance {
  id:             string;
  owner_id:       string;
  name:           string;
  description:    string;
  lat:            number;
  lng:            number;
  schedule:       unknown;
  contact_info:   unknown;
  orders_enabled: boolean;
  created_at:     Date;
  distanceKm:     number;
}

@Injectable()
export class GeoService {
  constructor(private prisma: PrismaService) {}

  async searchBusinessesNearby(
    dto: SearchBusinessDto,
  ): Promise<{ data: BusinessWithDistance[]; total: number }> {
    const radiusMeters = dto.radiusKm * 1000;
    const offset       = (dto.page - 1) * dto.limit;

    const results = await this.prisma.$queryRawUnsafe<
      Array<BusinessWithDistance & { total_count: string }>
    >(
      `SELECT
        b.*,
        ST_Distance(
          ST_MakePoint(b.lng, b.lat)::geography,
          ST_MakePoint($1, $2)::geography
        ) / 1000.0 AS "distanceKm",
        COUNT(*) OVER () AS total_count
       FROM businesses b
       WHERE
         ST_DWithin(
           ST_MakePoint(b.lng, b.lat)::geography,
           ST_MakePoint($1, $2)::geography,
           $3
         )
         AND ($4::text IS NULL OR LOWER(b.name) LIKE LOWER('%' || $4 || '%'))
         AND b.orders_enabled = true
       ORDER BY "distanceKm" ASC
       LIMIT $5 OFFSET $6`,
      dto.lng,
      dto.lat,
      radiusMeters,
      dto.query ?? null,
      dto.limit,
      offset,
    );

    const total = results.length > 0 ? Number(results[0].total_count) : 0;

    return {
      data: results.map(({ total_count: _tc, ...b }) => b),
      total,
    };
  }
}