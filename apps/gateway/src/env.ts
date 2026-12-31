import { base64Pem, baseEnvSchema } from '@prepvault/server-common';
import { z } from 'zod';

export const envSchema = baseEnvSchema.extend({
  PROXY_SECRET: z.string().min(32),
  INTERNAL_TOKEN_PRIVATE_KEY: base64Pem,
  NOTES_SERVICE_URL: z.url(),
  PRACTICE_SERVICE_URL: z.url(),
});
