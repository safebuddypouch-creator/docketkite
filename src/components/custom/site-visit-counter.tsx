// @polsia:user-owned — record + display Postgres-backed marketing visit totals.

'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { SiteVisitCount } from '@/lib/contracts/site-visits';
import { isCountableVisitPath } from '@/lib/site-visits';
import { cn } from '@/lib/utils';

const SESSION_PREFIX = 'dk-site-visit:';

/**
 * Fires once per countable marketing path per browser tab session.
 * Mounted from GlobalMounts so asset/API traffic never increments the counter.
 */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isCountableVisitPath(pathname)) return;
    if (typeof window === 'undefined') return;

    const key = `${SESSION_PREFIX}${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, 'pending');
    } catch {
      // Private mode / blocked storage — still count once for this mount.
    }

    let cancelled = false;
    void apiFetch('/api/site-visits', {
      method: 'POST',
      body: JSON.stringify({ path: pathname }),
      schema: SiteVisitCount,
    })
      .then(() => {
        if (cancelled) return;
        try {
          sessionStorage.setItem(key, '1');
        } catch {
          // ignore
        }
      })
      .catch(() => {
        try {
          sessionStorage.removeItem(key);
        } catch {
          // ignore
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}

type VisitCountLabelProps = {
  className?: string;
  /** Text shown before the number, e.g. " · ". */
  prefix?: string;
};

/** Subtle footer line: "1,234 visits". Renders nothing until the total loads. */
export function VisitCountLabel({ className, prefix = '' }: VisitCountLabelProps) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void apiFetch('/api/site-visits', { schema: SiteVisitCount })
      .then((data) => {
        if (!cancelled) setCount(data.count);
      })
      .catch(() => {
        // Footer stays quiet if the counter is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return (
    <span className={cn(className)} aria-live="polite">
      {prefix}
      {count.toLocaleString('en-US')} visits
    </span>
  );
}
