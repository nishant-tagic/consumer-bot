import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true, collection: 'customers' })
export class CustomerEntity {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: false, trim: true })
  phone?: string;
}

export type CustomerDocument = HydratedDocument<CustomerEntity>;

export const CustomerSchema = SchemaFactory.createForClass(CustomerEntity);
CustomerSchema.index({ email: 1 }, { unique: true });
