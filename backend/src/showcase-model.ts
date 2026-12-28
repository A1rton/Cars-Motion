import { z } from 'zod';
import { slug } from './validation.js';

// This reserved target cannot be a vehicle slug or an inventory gallery.
export const showcaseTarget = '@showcase';
export const showcaseDraft = z.object({
  images: z.array(z.object({
    vehicleId: slug,
    id: z.uuid().nullable(),
    pendingFile: z.uuid().optional(),
    description: z.string().max(180),
    power: z.string().max(32),
    drive: z.string().max(48),
    transmission: z.string().max(64),
  }).strict()).max(30),
}).strict();

export type ShowcaseItem = z.infer<typeof showcaseDraft>['images'][number];
