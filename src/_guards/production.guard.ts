import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { ConfigService } from '../config/config.service';
import { ENVIRONMENTS } from '../constants';

@Injectable()
export class ProductionGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(_context: ExecutionContext): boolean {
    return this.configService.env === ENVIRONMENTS.PRODUCTION;
  }
}
