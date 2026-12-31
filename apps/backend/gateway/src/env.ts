import { baseEnvSchema } from '@prepvault/backend-common';
import { z } from 'zod';

export const envSchema = baseEnvSchema.extend({
  PROXY_SECRET: z.string().min(32),
});
