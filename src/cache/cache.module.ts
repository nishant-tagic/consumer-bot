import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Module, Logger } from '@nestjs/common';
import type { RedisClientOptions } from 'redis';
import { redisStore } from 'cache-manager-redis-yet';

import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';

@Module({
  imports: [
    NestCacheModule.registerAsync<RedisClientOptions>({
      isGlobal: true,
      imports: [ConfigModule.register()],
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger('CacheModule');
        const redisHost = configService.get<string>('cache.redisHost');
        const redisPort = configService.get<number>('cache.redisPort');

        // If Redis is not configured, use in-memory cache
        if (!redisHost) {
          logger.log('Redis not configured, using in-memory cache');
          return {
            ttl: 60000, // 1 minute default
            max: 100, // Max items in memory cache
          };
        }

        // Try to connect to Redis with error handling
        try {
          logger.log(`Attempting to connect to Redis at ${redisHost}:${redisPort}`);
          const store = await redisStore({
            socket: {
              host: redisHost,
              port: redisPort,
              connectTimeout: 5000, // 5 second timeout
            },
            ttl: 60000,
          });
          
          logger.log('✅ Successfully connected to Redis cache');
          return { store };
        } catch (error) {
          logger.warn(
            `⚠️  Failed to connect to Redis at ${redisHost}:${redisPort}. Falling back to in-memory cache.`,
          );
          logger.warn(`Error: ${error instanceof Error ? error.message : String(error)}`);
          
          // Fallback to in-memory cache if Redis connection fails
          return {
            ttl: 60000,
            max: 100,
          };
        }
      },
      inject: [ConfigService],
    }),
  ],
  exports: [NestCacheModule],
})
export class CacheModule {}

