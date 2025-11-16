import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

import { Environment, ENVIRONMENTS } from '../constants';

@Injectable()
export class ConfigService {
  constructor(private readonly config: NestConfigService) {}

  get<T = any>(key: string): T | undefined {
    return this.config.get<T>(key);
  }

  getOrThrow<T = any>(key: string): T {
    return this.config.getOrThrow<T>(key);
  }

  get appName(): string {
    return this.config.get<string>('app.name', { infer: true }) ?? 'bot-platform';
  }

  get env(): Environment {
    return (this.config.get<string>('app.env', { infer: true }) ?? ENVIRONMENTS.DEVELOPMENT) as Environment;
  }

  get isProduction(): boolean {
    return this.env === ENVIRONMENTS.PRODUCTION;
  }

  get port(): number {
    return this.config.get<number>('app.port', { infer: true }) ?? 3000;
  }

  get apiPrefix(): string {
    return this.config.get<string>('app.apiPrefix', { infer: true }) ?? '/api';
  }

  get mongoUri(): string {
    return this.config.getOrThrow<string>('database.mongoUri', { infer: true });
  }

  // get mongoReplicaSet(): string | undefined {
  //   return this.config.get<string>('database.mongoReplicaSet', { infer: true });
  // }

  get rateLimitTtl(): number {
    return this.config.get<number>('security.rateLimitTtl', { infer: true }) ?? 60;
  }

  get rateLimit(): number {
    return this.config.get<number>('security.rateLimit', { infer: true }) ?? 100;
  }
}
