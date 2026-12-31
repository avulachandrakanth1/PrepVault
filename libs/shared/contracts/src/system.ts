import { z } from 'zod';

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  commit: z.string(),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

const serviceStateSchema = z.enum(['up', 'down']);
export type ServiceState = z.infer<typeof serviceStateSchema>;

export const wakeResponseSchema = z.object({
  status: z.enum(['ready', 'starting']),
  services: z.object({
    gateway: serviceStateSchema,
    notes: serviceStateSchema,
    practice: serviceStateSchema,
  }),
});
export type WakeResponse = z.infer<typeof wakeResponseSchema>;
