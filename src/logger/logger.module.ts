import { DynamicModule, Global, Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

import { ConfigService } from '../config/config.service';
import { AppLoggerService } from './logger.service';

@Global()
@Module({})
export class LoggerModule {
  static forRoot(): DynamicModule {
    return {
      module: LoggerModule,
      imports: [
        PinoLoggerModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            pinoHttp: {
              level: configService.isProduction ? 'info' : 'debug',
              transport: configService.isProduction
                ? undefined
                : {
                    target: 'pino-pretty',
                    options: {
                      singleLine: true,
                      colorize: true,
                    },
                  },
              autoLogging: true,
              redact: {
                paths: ['req.headers.authorization'],
                censor: '[REDACTED]',
              },
            },
          }),
        }),
      ],
      providers: [AppLoggerService],
      exports: [PinoLoggerModule, AppLoggerService],
    };
  }
}
