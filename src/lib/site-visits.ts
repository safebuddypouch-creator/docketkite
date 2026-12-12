// @polsia:user-owned — which public routes count as a meaningful site visit.
// Keep this module client-safe (no server-only / Prisma imports).

/** Public marketing pages that should increment the visit counter. */
export const COUNTABLE_VISIT_PATHS = [
  '/',
  '/tampa',
  '/compare',
  '/pricing',
  '/faq',
  '/contact',
] as const;

export type CountableVisitPath = (typeof COUNTABLE_VISIT_PATHS)[number];

const countableSet = new Set<string>(COUNTABLE_VISIT_PATHS);

/** True when `pathname` is an exact public marketing route we count. */
export function isCountableVisitPath(pathname: string): pathname is CountableVisitPath {
  // Strip trailing slash except for root so "/pricing/" still matches.
  const normalized =
    pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return countableSet.has(normalized);
}
