import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';

import configuration from './configuration';
import { ConfigService } from './config.service';
import { validationSchema } from './validation';

@Module({})
export class ConfigModule {
  static register(): DynamicModule {
    return {
      module: ConfigModule,
      global: true,
      imports: [
        NestConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
          validationSchema,
          validationOptions: {
            abortEarly: false,
          },
          cache: true,
          expandVariables: true,
        }),
      ],
      providers: [ConfigService],
      exports: [NestConfigModule, ConfigService],
    };
  }
}
