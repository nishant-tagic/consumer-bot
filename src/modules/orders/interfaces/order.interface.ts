import type { Document } from 'mongoose';

import type { ORDER_STATUS } from '../constants';

type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export interface Order extends Document {
  readonly customerId: string;
  readonly totalAmount: number;
  readonly status: OrderStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
