import { Test }           from '@nestjs/testing';
import { OrdersService }  from '../../src/modules/orders/orders.service';
import { PrismaService }  from '../../src/database/prisma.service';
import { NotificationsService } from '../../src/modules/notifications/notifications.service';
import {
  BadRequestException, NotFoundException,
} from '@nestjs/common';
import { OrderStatus } from '../../src/shared';

const mockBusiness = {
  id: 'biz-1', ownerId: 'owner-1',
  ordersEnabled: true, name: 'Frutería',
};
const mockProduct = {
  id: 'prod-1', businessId: 'biz-1',
  name: 'Manzana', price: 1000, stock: 10, isActive: true,
};
const mockOrder = {
  id: 'order-1', buyerId: 'buyer-1', businessId: 'biz-1',
  status: OrderStatus.PENDING,
  createdAt: new Date(),
  items: [{ productId: 'prod-1', quantity: 2, unitPrice: 1000, productName: 'Manzana', id: 'item-1', orderId: 'order-1' }],
  business: mockBusiness,
};

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma:  any;
  let notifs:  { notify: jest.Mock };

  beforeEach(async () => {
    prisma = {
      business:  { findUnique: jest.fn() },
      product:   { findUnique: jest.fn(), update: jest.fn() },
      order:     { create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), findMany: jest.fn(), count: jest.fn() },
      $transaction: jest.fn((fn) => typeof fn === 'function' ? fn(prisma) : Promise.all(fn)),
    };
    notifs = { notify: jest.fn().mockResolvedValue(undefined) };

    const module = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService,        useValue: prisma },
        { provide: NotificationsService, useValue: notifs },
      ],
    }).compile();

    service = module.get(OrdersService);
  });

  describe('create()', () => {
    it('should throw NotFoundException if business not found', async () => {
      prisma.business.findUnique.mockResolvedValue(null);
      await expect(service.create('buyer-1', {
        businessId: 'biz-1', pickupTime: new Date().toISOString(), items: [],
      })).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if orders disabled', async () => {
      prisma.business.findUnique.mockResolvedValue({ ...mockBusiness, ordersEnabled: false });
      await expect(service.create('buyer-1', {
        businessId: 'biz-1', pickupTime: new Date().toISOString(), items: [],
      })).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on insufficient stock', async () => {
      prisma.business.findUnique.mockResolvedValue(mockBusiness);
      prisma.product.findUnique.mockResolvedValue({ ...mockProduct, stock: 1 });

      await expect(service.create('buyer-1', {
        businessId: 'biz-1',
        pickupTime: new Date().toISOString(),
        items: [{ productId: 'prod-1', quantity: 5 }],
      })).rejects.toThrow(BadRequestException);
    });

    it('should decrement stock and notify on success', async () => {
      prisma.business.findUnique.mockResolvedValue(mockBusiness);
      prisma.product.findUnique.mockResolvedValue(mockProduct);
      prisma.product.update.mockResolvedValue({ ...mockProduct, stock: 8 });
      prisma.order.create.mockResolvedValue(mockOrder);

      const result = await service.create('buyer-1', {
        businessId: 'biz-1',
        pickupTime: new Date().toISOString(),
        items: [{ productId: 'prod-1', quantity: 2 }],
      });

      expect(prisma.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { stock: { decrement: 2 } } }),
      );
      expect(notifs.notify).toHaveBeenCalledWith(
        'owner-1', expect.any(String), expect.any(Object),
        expect.any(String), expect.any(String),
      );
      expect(result.id).toBe('order-1');
    });
  });

  describe('cancel()', () => {
    it('should restore stock on cancellation', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder);
      prisma.order.update.mockResolvedValue({ ...mockOrder, status: OrderStatus.CANCELLED });
      prisma.product.update.mockResolvedValue({});
      prisma.$transaction.mockImplementation((ops: any[]) => Promise.all(ops));

      const result = await service.cancel('order-1', 'buyer-1');
      expect(result.message).toContain('cancelado');
    });

    it('should throw BadRequestException if order is not PENDING', async () => {
      prisma.order.findUnique.mockResolvedValue({ ...mockOrder, status: OrderStatus.ACCEPTED });
      await expect(service.cancel('order-1', 'buyer-1')).rejects.toThrow(BadRequestException);
    });
  });
});