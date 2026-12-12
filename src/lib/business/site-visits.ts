// @polsia:user-owned — Postgres-backed site visit counter helpers.
import 'server-only';
import { prisma } from '@/lib/db';

export const SITE_VISIT_COUNTER_ID = 'global';

/** Read the persisted total. Missing row → 0 (before first counted view). */
export async function getSiteVisitCount(): Promise<number> {
  const row = await prisma.siteVisitCounter.findUnique({
    where: { id: SITE_VISIT_COUNTER_ID },
    select: { count: true },
  });
  return row?.count ?? 0;
}

/** Atomically create-or-increment the singleton counter; returns the new total. */
export async function incrementSiteVisitCount(): Promise<number> {
  const row = await prisma.siteVisitCounter.upsert({
    where: { id: SITE_VISIT_COUNTER_ID },
    create: { id: SITE_VISIT_COUNTER_ID, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });
  return row.count;
}

/** Idempotent boot seed so GET never races a missing row. */
export async function ensureSiteVisitCounter(): Promise<void> {
  await prisma.siteVisitCounter.upsert({
    where: { id: SITE_VISIT_COUNTER_ID },
    create: { id: SITE_VISIT_COUNTER_ID, count: 0 },
    update: {},
  });
}
