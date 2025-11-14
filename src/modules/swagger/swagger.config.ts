import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Bot Platform API')
  .setDescription('Scalable NestJS bot platform with MongoDB and Fastify')
  .setVersion('1.0')
  .addTag('customers', 'Customer management endpoints')
  .addTag('orders', 'Order management endpoints')
  .addTag('health', 'Health check endpoints')
  .addBearerAuth()
  .build();

