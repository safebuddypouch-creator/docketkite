// @polsia:user-owned — public marketing visit counter (GET total / POST increment).
import 'server-only';
import { NextResponse } from 'next/server';
import {
  ensureSiteVisitCounter,
  getSiteVisitCount,
  incrementSiteVisitCount,
} from '@/lib/business/site-visits';
import { SiteVisitCount, SiteVisitIncrement } from '@/lib/contracts/site-visits';
import { clientIp, isRateLimited } from '@/lib/public-form-rate-limit';
import { sameOrigin } from '@/lib/same-origin';

export const dynamic = 'force-dynamic';

/** Per-IP cap — browsing many marketing pages is fine; scripted spam is not. */
const VISIT_MAX_PER_WINDOW = 40;
const VISIT_WINDOW_MS = 15 * 60 * 1000;
/** Shared cap so a rotated forwarding header cannot open unlimited buckets. */
const VISIT_GLOBAL_MAX = 200;
const VISIT_GLOBAL_WINDOW_MS = 60 * 1000;

export async function GET() {
  try {
    await ensureSiteVisitCounter();
    const count = await getSiteVisitCount();
    return NextResponse.json(SiteVisitCount.parse({ count }));
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  if (
    (await isRateLimited(`site-visits:${clientIp(req)}`, VISIT_MAX_PER_WINDOW, VISIT_WINDOW_MS)) ||
    (await isRateLimited('site-visits:global', VISIT_GLOBAL_MAX, VISIT_GLOBAL_WINDOW_MS))
  ) {
    return NextResponse.json({ error: 'visit_rate_limited' }, { status: 429 });
  }

  try {
    const parsed = SiteVisitIncrement.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'invalid_path' }, { status: 400 });
    }
    // Path is validated against the marketing allowlist; unused beyond that gate.
    void parsed.data.path;

    const count = await incrementSiteVisitCount();
    return NextResponse.json(SiteVisitCount.parse({ count }));
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
