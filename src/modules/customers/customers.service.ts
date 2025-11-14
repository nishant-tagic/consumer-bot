import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { createPaginationMeta } from '../../common/utils/pagination.util';
import { CONNECTION_DB } from '../../constants';
import type { Customer } from './interfaces/customer.interface';
import { CUSTOMER_MODEL } from './constants';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(CUSTOMER_MODEL, CONNECTION_DB.PRIMARY)
    private readonly customerModel: Model<Customer>,
  ) {}

  async create(payload: CreateCustomerDto): Promise<Customer> {
    const doc = new this.customerModel(payload);
    return doc.save();
  }

  async findAll(query: PaginationQueryDto): Promise<{ data: Customer[]; meta: ReturnType<typeof createPaginationMeta> }> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? Math.min(query.limit, 100) : 25;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.customerModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.customerModel.countDocuments().exec(),
    ]);

    return {
      data,
      meta: createPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string): Promise<Customer> {
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return customer;
  }

  async update(id: string, payload: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.customerModel
      .findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true })
      .exec();
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return customer;
  }

  async remove(id: string): Promise<Customer> {
    const customer = await this.customerModel.findByIdAndDelete(id).exec();
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return customer;
  }
}
