import {
  Injectable, NotFoundException, BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService }       from '../../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto, NotificationType, OrderStatus, UpdateOrderStatusDto, UserRole } from '../../shared';
import { APP_CONSTANTS } from '../../shared/constant';


@Injectable()
export class OrdersService {
  constructor(
    private prisma:  PrismaService,
    private notifs:  NotificationsService,
  ) {}

  // ------------------------------------------------------------------ CREATE
  async create(buyerId: string, dto: CreateOrderDto) {
    const business = await this.prisma.business.findUnique({
      where: { id: dto.businessId },
    });
    if (!business)          throw new NotFoundException('Negocio no encontrado');
    if (!business.ordersEnabled) throw new BadRequestException('Este negocio no acepta pedidos');

    // Valida stock de cada producto en una transacción
    return this.prisma.$transaction(async (tx) => {
      let total = 0;
      const snapshots: Array<{
        productId: string; productName: string;
        quantity: number;  unitPrice: number;
      }> = [];

      for (const item of dto.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || !product.isActive)
          throw new NotFoundException(`Producto ${item.productId} no disponible`);
        if (product.businessId !== dto.businessId)
          throw new BadRequestException(`Producto ${item.productId} no pertenece a este negocio`);
        if (product.stock < item.quantity)
          throw new BadRequestException(`Stock insuficiente para "${product.name}"`);

        const unitPrice = Number(product.price);
        total += unitPrice * item.quantity;
        snapshots.push({
          productId:   product.id,
          productName: product.name,
          quantity:    item.quantity,
          unitPrice,
        });

        // Descuenta stock inmediatamente al crear el pedido (reserva)
        await tx.product.update({
          where: { id: product.id },
          data:  { stock: { decrement: item.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          buyerId:    buyerId,
          businessId: dto.businessId,
          total,
          pickupTime: new Date(dto.pickupTime),
          items: {
            create: snapshots.map((s) => ({
              productId:   s.productId,
              productName: s.productName,
              quantity:    s.quantity,
              unitPrice:   s.unitPrice,
            })),
          },
        },
        include: { items: true },
      });

      // Notifica al dueño del negocio
      await this.notifs.notify(
        business.ownerId,
        NotificationType.NEW_ORDER,
        { orderId: order.id, buyerId },
        'Nuevo pedido recibido',
        `Tienes un pedido nuevo para retirar a las ${dto.pickupTime}`,
      );

      return order;
    });
  }

  // ------------------------------------------------------------------ STATUS
  async updateStatus(
    orderId:   string,
    userId:    string,
    userRole:  UserRole,
    dto:       UpdateOrderStatusDto,
  ) {
    const order = await this.prisma.order.findUnique({
      where:   { id: orderId },
      include: { business: true, items: true },
    });
    if (!order) throw new NotFoundException('Pedido no encontrado');

    // Solo el dueño del negocio puede actualizar ACCEPTED/REJECTED/READY/DELIVERED
    if (userRole === UserRole.BUSINESS && order.business.ownerId !== userId)
      throw new ForbiddenException('No tienes permisos sobre este pedido');

    // Si se rechaza, restaura el stock
    if (dto.status === 'REJECTED') {
      await this.prisma.$transaction(
        order.items.map((item) =>
          this.prisma.product.update({
            where: { id: item.productId },
            data:  { stock: { increment: item.quantity } },
          }),
        ),
      );
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data:  { status: dto.status as OrderStatus },
    });

    // Notifica al comprador según el nuevo estado
    const notifMap: Record<string, { type: NotificationType; title: string; body: string }> = {
      ACCEPTED:  { type: NotificationType.ORDER_ACCEPTED,  title: 'Pedido aceptado',   body: 'Tu pedido fue aceptado por el negocio' },
      REJECTED:  { type: NotificationType.ORDER_REJECTED,  title: 'Pedido rechazado',  body: 'El negocio no pudo aceptar tu pedido' },
      READY:     { type: NotificationType.ORDER_READY,     title: 'Pedido listo',       body: 'Tu pedido está listo para retirar' },
      DELIVERED: { type: NotificationType.ORDER_DELIVERED, title: 'Pedido entregado',  body: 'El pedido fue marcado como entregado. ¡Valora tu experiencia!' },
    };

    const notif = notifMap[dto.status];
    if (notif) {
      await this.notifs.notify(order.buyerId, notif.type, { orderId }, notif.title, notif.body);
    }

    return updated;
  }

  // ------------------------------------------------------------------ LIST
  async listForUser(userId: string, role: UserRole, page = 1, limit = 20) {
    const where = role === UserRole.BUSINESS
      ? { business: { ownerId: userId } }
      : { buyerId: userId };

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  // ------------------------------------------------------------------ CANCEL
  async cancel(orderId: string, buyerId: string) {
    const order = await this.prisma.order.findUnique({
      where:   { id: orderId },
      include: { items: true },
    });
    if (!order)              throw new NotFoundException('Pedido no encontrado');
    if (order.buyerId !== buyerId) throw new ForbiddenException();
    if (order.status !== OrderStatus.PENDING)
      throw new BadRequestException('Solo se pueden cancelar pedidos pendientes');

    // Ventana de cancelación
    const diffMin = (Date.now() - order.createdAt.getTime()) / 60_000;
    if (diffMin > APP_CONSTANTS.ORDER_CANCELLATION_WINDOW_MINUTES)
      throw new BadRequestException('Ventana de cancelación expirada');

    await this.prisma.$transaction([
      this.prisma.order.update({
        where: { id: orderId },
        data:  { status: OrderStatus.CANCELLED },
      }),
      ...order.items.map((item) =>
        this.prisma.product.update({
          where: { id: item.productId },
          data:  { stock: { increment: item.quantity } },
        }),
      ),
    ]);

    return { message: 'Pedido cancelado y stock restaurado' };
  }
}