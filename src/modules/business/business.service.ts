// apps/backend/src/modules/business/business.service.ts

import {
  Injectable, NotFoundException, ForbiddenException, ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { GeoService }    from '../geo/geo.service';
import {
  CreateBusinessDto, UpdateBusinessDto, SearchBusinessDto,
} from '../../shared';

@Injectable()
export class BusinessService {
  constructor(
    private prisma: PrismaService,
    private geo:    GeoService,
  ) {}

  async create(ownerId: string, dto: CreateBusinessDto) {
    const exists = await this.prisma.business.findUnique({ where: { ownerId } });
    if (exists) throw new ConflictException('Este usuario ya tiene un negocio registrado');

    const normalizedRut = dto.businessRut.replace(/\./g, '').replace(/-/g, '').toUpperCase();

    const rutExists = await this.prisma.business.findUnique({
      where: { businessRut: normalizedRut },
    });
    if (rutExists) throw new ConflictException('RUT de negocio ya registrado');

    return this.prisma.business.create({
      data: {
        ownerId,
        name:          dto.name,
        businessRut:   normalizedRut,
        category:      dto.category,
        description:   dto.description,
        history:       dto.history,
        lat:           dto.lat,
        lng:           dto.lng,
        schedule:      dto.schedule,
        contactInfo:   dto.contactInfo,
        ordersEnabled: dto.ordersEnabled ?? false,
        isVerified:    false,
      },
    });
  }

  async findById(id: string) {
    const business = await this.prisma.business.findUnique({
      where:   { id },
      include: { products: { where: { isActive: true } } },
    });
    if (!business) throw new NotFoundException('Negocio no encontrado');
    return business;
  }

  async findByOwner(ownerId: string) {
    const business = await this.prisma.business.findUnique({
      where:   { ownerId },
      include: { products: true },
    });
    if (!business) throw new NotFoundException('No tienes un negocio registrado');
    return business;
  }

  async update(id: string, ownerId: string, dto: UpdateBusinessDto) {
    const business = await this.prisma.business.findUnique({ where: { id } });
    if (!business)                    throw new NotFoundException('Negocio no encontrado');
    if (business.ownerId !== ownerId) throw new ForbiddenException();

    return this.prisma.business.update({
      where: { id },
      data:  dto,
    });
  }

  async search(dto: SearchBusinessDto) {
    return this.geo.searchBusinessesNearby(dto);
  }
}