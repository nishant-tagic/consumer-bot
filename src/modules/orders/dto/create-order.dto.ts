import { IsEnum, IsMongoId, IsNumber, IsOptional } from 'class-validator';

import { ORDER_STATUS } from '../constants';

type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export class CreateOrderDto {
  @IsMongoId()
  customerId!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  totalAmount!: number;

  @IsOptional()
  @IsEnum(ORDER_STATUS, {
    message: `status must be one of ${Object.values(ORDER_STATUS).join(', ')}`,
  })
  status?: OrderStatus;
}
