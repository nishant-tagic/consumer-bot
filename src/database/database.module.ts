import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CONNECTION_DB } from '../constants';
import { ConfigService } from '../config/config.service';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      connectionName: CONNECTION_DB.PRIMARY,
      useFactory: async (configService: ConfigService) => ({
        uri: configService.mongoUri,
        // replicaSet: configService.mongoReplicaSet,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
        minPoolSize: 1,
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
