export const CONNECTION_DB = {
  PRIMARY: 'PRIMARY_CONNECTION',
} as const;

export const LOGGER_CONTEXT = {
  HTTP: 'HTTP',
  LIFECYCLE: 'LIFECYCLE',
} as const;

export const DEFAULT_API_PREFIX = '/api';

export const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test',
} as const;

export type Environment = (typeof ENVIRONMENTS)[keyof typeof ENVIRONMENTS];
