export default () => ({
  app: {
    name: process.env.APP_NAME ?? 'servio-platform',
    env: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '3000', 10),
    apiPrefix: process.env.API_GLOBAL_PREFIX ?? '/api',
    enableVersioning: process.env.API_ENABLE_VERSIONING === 'true',
  },
  database: {
    mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/bot-platform',
    // mongoReplicaSet: process.env.MONGODB_REPLICA_SET,
  },
  cache: {
    redisHost: process.env.REDIS_HOST, // Optional - will use in-memory cache if not set
    redisPort: parseInt(process.env.REDIS_PORT ?? '6379', 10),
  },
  security: {
    rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL ?? '60', 10),
    rateLimit: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  },
});
