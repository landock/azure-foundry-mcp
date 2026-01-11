import { z } from 'zod';

const envSchema = z.object({
  AZURE_FOUNDRY_ENDPOINT: z.string().url('AZURE_FOUNDRY_ENDPOINT must be a valid URL'),
  AZURE_FOUNDRY_AGENT_NAME: z.string().min(1, 'AZURE_FOUNDRY_AGENT_NAME is required'),
  CONVERSATION_TTL_HOURS: z.coerce
    .number()
    .positive('CONVERSATION_TTL_HOURS must be positive')
    .default(24),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace'], {
      errorMap: () => ({
        message: 'LOG_LEVEL must be one of: fatal, error, warn, info, debug, trace',
      }),
    })
    .default('info'),
  CLEANUP_INTERVAL_MINUTES: z.coerce
    .number()
    .positive('CLEANUP_INTERVAL_MINUTES must be positive')
    .default(15),
});

export const ENV = envSchema.parse(process.env);
