import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';

import type { FastifyRequest, FastifyReply } from 'fastify';

import { AppLoggerService } from '../logger/logger.service';
import { LOGGER_CONTEXT_KEY } from '../logger/logger.decorator';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLoggerService, private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const now = Date.now();
    const handlerContext =
      this.reflector.get<string>(LOGGER_CONTEXT_KEY, context.getHandler()) ??
      context.getClass().name;

    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<FastifyRequest & { id?: string }>();
    const method = request?.method;
    const url = request?.url;

    this.logger.setContext(handlerContext);
    this.logger.log(`Incoming request ${method} ${url}`, handlerContext);

    return next.handle().pipe(
      tap({
        next: () => {
          const response = httpContext.getResponse<FastifyReply>();
          this.logger.log(
            `Request ${method} ${url} completed with status ${response.statusCode} in ${Date.now() - now}ms`,
            handlerContext,
          );
        },
        error: (error: unknown) => {
          this.logger.error(
            `Request ${method} ${url} failed after ${Date.now() - now}ms`,
            error instanceof Error ? error.stack : undefined,
            handlerContext,
          );
        },
      }),
    );
  }
}
