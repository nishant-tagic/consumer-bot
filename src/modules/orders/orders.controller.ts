import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CacheInterceptor } from '@nestjs/cache-manager';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { LoggerContext } from '../../logger/logger.decorator';
import { CacheTTL } from '../../common/decorators/cache-ttl.decorator';
import { ORDER_STATUS } from './constants';
import { OrdersService, OrderQuery } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@ApiTags('orders')
@Controller({ path: 'orders', version: ['1'] })
@LoggerContext('OrdersController')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() payload: CreateOrderDto) {
    return this.ordersService.create(payload);
  }

  @Get()
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(30000) // Cache for 30 seconds
  @ApiOperation({ summary: 'Get all orders with optional status filter' })
  @ApiQuery({ name: 'status', required: false, enum: ORDER_STATUS })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  findAll(@Query() query: PaginationQueryDto & { status?: string}) {
    const normalized: OrderQuery = {
      page: query.page,
      limit: query.limit,
    };

    if (query.status) {
      const status = query.status.toUpperCase();
      if ((Object.values(ORDER_STATUS) as string[]).includes(status)) {
        normalized.status = status as (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
      }
    }

    return this.ordersService.findAll(normalized);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() payload: UpdateOrderDto) {
    return this.ordersService.update(id, payload);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }
}
