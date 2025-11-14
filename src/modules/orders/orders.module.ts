import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CONNECTION_DB } from '../../constants';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ORDER_MODEL } from './constants';
import { OrderSchema } from './schemas/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        {
          name: ORDER_MODEL,
          schema: OrderSchema,
        },
      ],
      CONNECTION_DB.PRIMARY,
    ),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
