import type { Document } from 'mongoose';

export interface Customer extends Document {
  readonly name: string;
  readonly email: string;
  readonly phone?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
