import { z } from 'zod';

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  commit: z.string(),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const wakeResponseSchema = z.object({
  status: z.enum(['ready', 'starting']),
});
export type WakeResponse = z.infer<typeof wakeResponseSchema>;
