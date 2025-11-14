import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class AppLoggerService implements NestLoggerService {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext('AppLogger');
  }

  setContext(context: string): void {
    this.logger.setContext(context);
  }

  log(message: unknown, context?: string): void {
    this.logger.info({ context }, message as string);
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.logger.error({ context, trace }, message as string);
  }

  warn(message: unknown, context?: string): void {
    this.logger.warn({ context }, message as string);
  }

  debug(message: unknown, context?: string): void {
    this.logger.debug({ context }, message as string);
  }

  verbose(message: unknown, context?: string): void {
    this.logger.debug({ context }, message as string);
  }
}
