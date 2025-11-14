import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CONNECTION_DB } from '../../constants';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CUSTOMER_MODEL } from './constants';
import { CustomerSchema } from './schemas/customer.schema';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        {
          name: CUSTOMER_MODEL,
          schema: CustomerSchema,
        },
      ],
      CONNECTION_DB.PRIMARY,
    ),
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
