import { SetMetadata } from '@nestjs/common';

export const LOGGER_CONTEXT_KEY = 'loggerContext';

export const LoggerContext = (context: string) => SetMetadata(LOGGER_CONTEXT_KEY, context);
