import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { AppLoggerService } from './logger/logger.service';
import { swaggerConfig } from './modules/swagger/swagger.config';

async function bootstrap(): Promise<NestFastifyApplication> {
  const fastifyAdapter = new FastifyAdapter({
    logger: false,
    requestTimeout: 30000, // 30 seconds
    bodyLimit: 1048576, // 1 MB
  });

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, fastifyAdapter);

  // ─────────────────────────────────────────────
  // Fastify plugins
  // ─────────────────────────────────────────────
  await app.register(require('@fastify/compress'), { 
    encodings: ['gzip', 'deflate'],
    threshold: 1024,
  });
  
  await app.register(require('@fastify/helmet'), {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  });

  app.enableCors({
    origin: '*',
    allowedHeaders: '*',
    credentials: true,
  });

  // Enable graceful shutdown hooks for Nest lifecycle-aware services
  app.enableShutdownHooks();

  // ─────────────────────────────────────────────
  // Core setup
  // ─────────────────────────────────────────────
  const configService = app.get(ConfigService);

  app.setGlobalPrefix(configService.apiPrefix, {
    exclude: ['healthz'],
  });

  const logger = await app.resolve(AppLoggerService);
  app.useLogger(logger);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidUnknownValues: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (configService.get<boolean>('app.enableVersioning')) {
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  }

  // Add correlation ID middleware for request tracing
  app.use(new CorrelationIdMiddleware().use);

  // ─────────────────────────────────────────────
  // Swagger setup (dev / staging only)
  // ─────────────────────────────────────────────
  if (!configService.isProduction) {
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
    logger.log('📚 Swagger documentation available at /api/docs');
  }

  // ─────────────────────────────────────────────
  // Start server
  // ─────────────────────────────────────────────
  const port = configService.port;

  await app.listen(port, '0.0.0.0');

  logger.log(`🚀 Servio Platform listening on port ${port}`);
  logger.log(`Environment: ${configService.env}`);
  logger.log(`Health check available at: ${configService.apiPrefix}/health`);

  return app;
}

// ─────────────────────────────────────────────
// Graceful shutdown handler
// ─────────────────────────────────────────────
async function gracefulShutdown(app: NestFastifyApplication, signal: string): Promise<void> {
  console.log(`\n${signal} received, starting graceful shutdown...`);
  try {
    await app.close();
    console.log('✅ Application closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
}

// ─────────────────────────────────────────────
// Bootstrap and global error handling
// ─────────────────────────────────────────────
let app: NestFastifyApplication;

bootstrap()
  .then((appInstance) => {
    app = appInstance;
  })
  .catch((err) => {
    console.error('❌ Failed to start application:', err);
    process.exit(1);
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error(
    JSON.stringify({
      level: 'error',
      type: 'unhandledRejection',
      timestamp: new Date().toISOString(),
      message: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    }),
  );
  console.error({ level: 'error', message: 'Promise - Unhandled Rejection', promise });
  // process.exit(1); // optional in prod
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error(
    JSON.stringify({
      level: 'error',
      type: 'uncaughtException',
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
    }),
  );
  process.exit(1); // Always exit on uncaught exceptions
});

// Graceful shutdown signals
process.on('SIGTERM', () => app && gracefulShutdown(app, 'SIGTERM'));
process.on('SIGINT', () => app && gracefulShutdown(app, 'SIGINT'));
