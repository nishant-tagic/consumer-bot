import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { ConfigModule } from './config/config.module';
import { ConfigService } from './config/config.service';
import { DatabaseModule } from './database/database.module';
import { LoggerModule } from './logger/logger.module';
import { SharedModule } from './shared/shared.module';
import { CacheModule } from './cache/cache.module';

import { LoggingInterceptor } from './_interceptors/logging.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

import { CustomersModule } from './modules/customers/customers.module';
import { OrdersModule } from './modules/orders/orders.module';
import { HealthModule } from './modules/health/health.module';
import { ContextLayerModule } from './modules/context-layer/context-layer.module';
import { ChatGatewayModule } from './modules/chat-gateway/chat.module';

import { ProductionGuard } from './_guards/production.guard';

@Module({
  imports: [
    ConfigModule.register(),
    LoggerModule.forRoot(),
    DatabaseModule,
    CacheModule,
    SharedModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.rateLimitTtl,
            limit: config.rateLimit,
          },
        ],
      }),
    }),
    TerminusModule,
    CustomersModule,
    OrdersModule,
    HealthModule,
    ContextLayerModule,
    ChatGatewayModule,
  ],

  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    ProductionGuard,
  ],
})
export class AppModule {}
