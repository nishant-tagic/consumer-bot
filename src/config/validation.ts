import * as Joi from 'joi';

export const validationSchema = Joi.object({
  APP_NAME: Joi.string().default('bot-platform'),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  API_GLOBAL_PREFIX: Joi.string().default('/api'),
  API_ENABLE_VERSIONING: Joi.boolean().truthy('true').falsy('false').default(false),
  MONGODB_URI: Joi.string().uri({ scheme: [/mongodb/] }).required(),
  MONGODB_REPLICA_SET: Joi.string().optional(),
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  RATE_LIMIT_TTL: Joi.number().positive().default(60),
  RATE_LIMIT_MAX: Joi.number().positive().default(100),
});
