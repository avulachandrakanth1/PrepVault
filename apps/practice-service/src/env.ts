import { base64Pem, baseEnvSchema } from '@prepvault/server-common';

export const envSchema = baseEnvSchema.extend({
  INTERNAL_TOKEN_PUBLIC_KEY: base64Pem,
});
