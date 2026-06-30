import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import {
  CreateProductDto, UpdateProductDto, UpdateStockDto,
} from '../../shared';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // Valida que el producto pertenezca al negocio del usuario
  private async assertOwnership(productId: string, ownerId: string) {
    const product = await this.prisma.product.findUnique({
      where:   { id: productId },
      include: { business: true },
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    if (product.business.ownerId !== ownerId) throw new ForbiddenException();
    return product;
  }

  async create(ownerId: string, dto: CreateProductDto) {
  const business = await this.prisma.business.findUnique({ where: { ownerId } });
  if (!business) throw new NotFoundException('Primero debes registrar tu negocio');

  return this.prisma.product.create({
    data: {
      businessId:  business.id,
      name:        dto.name,
      description: dto.description,
      price:       dto.price,
      stock:       dto.stock,
      imageUrl:    dto.imageUrl,
      isActive:    dto.isActive ?? true,
    },
  });
}

  async findByBusiness(businessId: string) {
    return this.prisma.product.findMany({
      where:   { businessId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async findAll(ownerId: string) {
    const business = await this.prisma.business.findUnique({ where: { ownerId } });
    if (!business) throw new NotFoundException('No tienes un negocio registrado');

    return this.prisma.product.findMany({
      where:   { businessId: business.id },
      orderBy: { name: 'asc' },
    });
  }

  async update(productId: string, ownerId: string, dto: UpdateProductDto) {
    await this.assertOwnership(productId, ownerId);
    return this.prisma.product.update({
      where: { id: productId },
      data:  dto,
    });
  }

  async updateStock(productId: string, ownerId: string, dto: UpdateStockDto) {
    const product = await this.assertOwnership(productId, ownerId);
    const newStock = product.stock + dto.delta;

    if (newStock < 0)
      throw new BadRequestException('El stock no puede quedar negativo');

    return this.prisma.product.update({
      where: { id: productId },
      data:  { stock: newStock },
      select: { id: true, name: true, stock: true },
    });
  }

  async deactivate(productId: string, ownerId: string) {
    await this.assertOwnership(productId, ownerId);
    return this.prisma.product.update({
      where: { id: productId },
      data:  { isActive: false },
      select: { id: true, name: true, isActive: true },
    });
  }
}