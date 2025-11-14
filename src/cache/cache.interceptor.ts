import { CACHE_KEY_METADATA, CacheInterceptor as NestCacheInterceptor } from '@nestjs/cache-manager';
import { ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class HttpCacheInterceptor extends NestCacheInterceptor {
  trackBy(context: ExecutionContext): string | undefined {
    const request = context.switchToHttp().getRequest();
    const { httpAdapter } = this.httpAdapterHost;

    const isGetRequest = httpAdapter.getRequestMethod(request) === 'GET';
    const excludePaths = ['/healthz', '/health'];
    const requestUrl = httpAdapter.getRequestUrl(request);

    // Don't cache health endpoints or non-GET requests
    if (!isGetRequest || excludePaths.some((path) => requestUrl.includes(path))) {
      return undefined;
    }

    // Check if custom cache key is set via decorator
    const cacheKey = this.reflector.get(CACHE_KEY_METADATA, context.getHandler());
    if (cacheKey) {
      return cacheKey;
    }

    // Default cache key: URL + query params
    return httpAdapter.getRequestUrl(request);
  }
}

