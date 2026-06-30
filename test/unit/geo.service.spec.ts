import { Test }        from '@nestjs/testing';
import { GeoService }  from '../../src/modules/geo/geo.service';
import { PrismaService } from '../../src/database/prisma.service';

describe('GeoService', () => {
  let service: GeoService;
  let prisma:  { $queryRaw: jest.Mock };

  beforeEach(async () => {
    prisma = { $queryRaw: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        GeoService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(GeoService);
  });

  it('should return businesses with distanceKm sorted ascending', async () => {
    prisma.$queryRaw.mockResolvedValue([
      { id: 'b1', name: 'Frutería', distanceKm: 0.5, total_count: BigInt(2) },
      { id: 'b2', name: 'Panadería', distanceKm: 1.2, total_count: BigInt(2) },
    ]);

    const result = await service.searchBusinessesNearby({
      lat: -34.17, lng: -70.74, radiusKm: 10, page: 1, limit: 20,
    });

    expect(result.total).toBe(2);
    expect(result.data[0].distanceKm).toBeLessThan(result.data[1].distanceKm);
    expect(result.data[0]).not.toHaveProperty('total_count');
  });

  it('should return empty when no businesses in radius', async () => {
    prisma.$queryRaw.mockResolvedValue([]);
    const result = await service.searchBusinessesNearby({
      lat: 0, lng: 0, radiusKm: 1, page: 1, limit: 20,
    });
    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(0);
  });
});