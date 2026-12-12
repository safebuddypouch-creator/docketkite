// @polsia:user-owned — shared zod contract for the site visit counter.
// Keep contract modules client-importable: zod only, no server-only imports.
import { z } from 'zod';
import { COUNTABLE_VISIT_PATHS } from '@/lib/site-visits';

export const SiteVisitIncrement = z.object({
  path: z.enum(COUNTABLE_VISIT_PATHS),
});

export const SiteVisitCount = z.object({
  count: z.number().int().nonnegative(),
});

export type SiteVisitIncrement = z.infer<typeof SiteVisitIncrement>;
export type SiteVisitCount = z.infer<typeof SiteVisitCount>;
