import {
  Controller, Get, Post, Patch,
  Body, Param, Query, UseGuards,
  ParseFloatPipe, DefaultValuePipe, ParseIntPipe,
} from '@nestjs/common';
import { BusinessService }   from './business.service';
import { JwtAuthGuard }      from '../auth/guards/jwt.guard';
import { RolesGuard }        from '../auth/guards/roles.guard';
import { Roles }             from '../auth/decorators/roles.decorator';
import { CurrentUser }       from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import {
  CreateBusinessDto, UpdateBusinessDto,
  SearchBusinessDto, UserRole,
} from '../../shared';

@Controller('business')
export class BusinessController {
  constructor(private business: BusinessService) {}

  // Búsqueda pública — no requiere auth
  @Get('search')
  search(
    @Query('lat',      ParseFloatPipe)                         lat: number,
    @Query('lng',      ParseFloatPipe)                         lng: number,
    @Query('radiusKm', new DefaultValuePipe(5), ParseFloatPipe) radiusKm: number,
    @Query('query')                                            query?: string,
    @Query('page',  new DefaultValuePipe(1),  ParseIntPipe)   page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe)   limit?: number,
  ) {
    return this.business.search({ lat, lng, radiusKm, query, page, limit });
  }

  // Detalle público de un negocio
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.business.findById(id);
  }

  // Crear negocio — solo rol BUSINESS
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUSINESS)
  create(
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(CreateBusinessDto)) dto: CreateBusinessDto,
  ) {
    return this.business.create(user.id, dto);
  }

  // Ver mi propio negocio
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUSINESS)
  findMine(@CurrentUser() user: { id: string }) {
    return this.business.findByOwner(user.id);
  }

  // Actualizar mi negocio
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUSINESS)
  update(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(UpdateBusinessDto)) dto: UpdateBusinessDto,
  ) {
    return this.business.update(id, user.id, dto);
  }
}