import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards,
} from '@nestjs/common';
import { ProductsService }   from './products.service';
import { JwtAuthGuard }      from '../auth/guards/jwt.guard';
import { RolesGuard }        from '../auth/guards/roles.guard';
import { Roles }             from '../auth/decorators/roles.decorator';
import { CurrentUser }       from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import {
  CreateProductDto, UpdateProductDto,
  UpdateStockDto, UserRole,
} from '../../shared';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private products: ProductsService) {}

  @Post()
  @Roles(UserRole.BUSINESS)
  create(
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(CreateProductDto)) dto: CreateProductDto,
  ) {
    return this.products.create(user.id, dto);
  }

  @Get()
  @Roles(UserRole.BUSINESS)
  findAll(@CurrentUser() user: { id: string }) {
    return this.products.findAll(user.id);
  }

  // Endpoint público para ver productos de un negocio (usado por compradores)
  @Get('business/:businessId')
  @UseGuards()  // sin roles — acceso público con token
  findByBusiness(@Param('businessId') businessId: string) {
    return this.products.findByBusiness(businessId);
  }

  @Patch(':id')
  @Roles(UserRole.BUSINESS)
  update(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(UpdateProductDto)) dto: UpdateProductDto,
  ) {
    return this.products.update(id, user.id, dto);
  }

  @Patch(':id/stock')
  @Roles(UserRole.BUSINESS)
  updateStock(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(UpdateStockDto)) dto: UpdateStockDto,
  ) {
    return this.products.updateStock(id, user.id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.BUSINESS)
  deactivate(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.products.deactivate(id, user.id);
  }
}