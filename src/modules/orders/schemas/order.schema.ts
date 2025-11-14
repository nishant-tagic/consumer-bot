import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

import { ORDER_STATUS } from '../constants';

type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

@Schema({ timestamps: true, collection: 'orders' })
export class OrderEntity {
  @Prop({ required: true, type: String, index: true })
  customerId!: string;

  @Prop({ required: true, type: Number })
  totalAmount!: number;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(ORDER_STATUS),
    default: ORDER_STATUS.PENDING,
  })
  status!: OrderStatus;
}

export type OrderDocument = HydratedDocument<OrderEntity>;

export const OrderSchema = SchemaFactory.createForClass(OrderEntity);
OrderSchema.index({ customerId: 1, status: 1 });
