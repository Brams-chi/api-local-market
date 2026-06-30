import {
  Controller, Post, Patch, Get, Delete,
  Body, Param, Query, UseGuards, ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { OrdersService }    from './orders.service';
import { JwtAuthGuard }     from '../auth/guards/jwt.guard';
import { RolesGuard }       from '../auth/guards/roles.guard';
import { Roles }            from '../auth/decorators/roles.decorator';
import { CurrentUser }      from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { CreateOrderDto, UpdateOrderStatusDto, UserRole } from '../../shared';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post()
  @Roles(UserRole.BUYER)
  create(
    @CurrentUser() user: { id: string },
    @Body(new ZodValidationPipe(CreateOrderDto)) dto: CreateOrderDto,
  ) {
    return this.orders.create(user.id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.BUSINESS)
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: UserRole },
    @Body(new ZodValidationPipe(UpdateOrderStatusDto)) dto: UpdateOrderStatusDto,
  ) {
    return this.orders.updateStatus(id, user.id, user.role, dto);
  }

  @Get()
  list(
    @CurrentUser() user: { id: string; role: UserRole },
    @Query('page',  new DefaultValuePipe(1),  ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.orders.listForUser(user.id, user.role, page, limit);
  }

  @Delete(':id')
  @Roles(UserRole.BUYER)
  cancel(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.orders.cancel(id, user.id);
  }
}