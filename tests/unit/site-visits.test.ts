import { describe, expect, it } from 'vitest';
import { SiteVisitCount, SiteVisitIncrement } from '@/lib/contracts/site-visits';
import { COUNTABLE_VISIT_PATHS, isCountableVisitPath } from '@/lib/site-visits';

describe('isCountableVisitPath', () => {
  it.each([...COUNTABLE_VISIT_PATHS])('counts marketing path %s', (path) => {
    expect(isCountableVisitPath(path)).toBe(true);
  });

  it('accepts a trailing slash on non-root paths', () => {
    expect(isCountableVisitPath('/pricing/')).toBe(true);
    expect(isCountableVisitPath('/tampa/')).toBe(true);
  });

  it.each([
    '/dashboard',
    '/dashboard/permits',
    '/admin',
    '/login',
    '/signup',
    '/api/site-visits',
    '/favicon.ico',
    '/_next/static/chunk.js',
    '/pricing/extra',
    '',
  ])('skips non-marketing path %s', (path) => {
    expect(isCountableVisitPath(path)).toBe(false);
  });
});

describe('site visit contracts', () => {
  it('accepts a countable increment payload', () => {
    expect(SiteVisitIncrement.parse({ path: '/' })).toEqual({ path: '/' });
    expect(SiteVisitIncrement.parse({ path: '/faq' })).toEqual({ path: '/faq' });
  });

  it('rejects API or dashboard paths', () => {
    expect(SiteVisitIncrement.safeParse({ path: '/api/site-visits' }).success).toBe(false);
    expect(SiteVisitIncrement.safeParse({ path: '/dashboard' }).success).toBe(false);
  });

  it('parses a non-negative count', () => {
    expect(SiteVisitCount.parse({ count: 0 })).toEqual({ count: 0 });
    expect(SiteVisitCount.parse({ count: 12_345 })).toEqual({ count: 12_345 });
    expect(SiteVisitCount.safeParse({ count: -1 }).success).toBe(false);
  });
});
