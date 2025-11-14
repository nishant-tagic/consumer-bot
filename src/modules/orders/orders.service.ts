import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { FilterQuery, Model } from 'mongoose';

import { createPaginationMeta } from '../../common/utils/pagination.util';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CONNECTION_DB } from '../../constants';
import { ORDER_MODEL, ORDER_STATUS } from './constants';
import type { Order } from './interfaces/order.interface';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

export type OrderQuery = PaginationQueryDto & {
  status?: (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(ORDER_MODEL, CONNECTION_DB.PRIMARY)
    private readonly orderModel: Model<Order>,
  ) {}

  async create(payload: CreateOrderDto): Promise<Order> {
    const doc = new this.orderModel(payload);
    return doc.save();
  }

  async findAll(query: OrderQuery): Promise<{ data: Order[]; meta: ReturnType<typeof createPaginationMeta> }> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? Math.min(query.limit, 100) : 25;
    const skip = (page - 1) * limit;

    const filters: FilterQuery<Order> = {};
    if (query.status) {
      Object.assign(filters, { status: query.status });
    }

    const [data, total] = await Promise.all([
      this.orderModel.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.orderModel.countDocuments(filters).exec(),
    ]);

    return {
      data,
      meta: createPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }
    return order;
  }

  async update(id: string, payload: UpdateOrderDto): Promise<Order> {
    const order = await this.orderModel
      .findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true })
      .exec();
    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }
    return order;
  }

  async remove(id: string): Promise<Order> {
    const order = await this.orderModel.findByIdAndDelete(id).exec();
    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }
    return order;
  }
}
