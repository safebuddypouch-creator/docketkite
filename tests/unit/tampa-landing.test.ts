// @polsia:user-owned — Meta Tampa campaign landing regressions.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { navItems } from '@/lib/nav';

describe('Tampa campaign landing', () => {
  const page = readFileSync(path.join(process.cwd(), 'src/app/(custom)/tampa/page.tsx'), 'utf8');

  it('ships a /tampa route with Meta UTM signup CTAs', () => {
    expect(page).toContain("'/signup?utm_source=meta&utm_campaign=tampa_launch'");
    expect(page).toContain('City of Tampa remodel permits');
    expect(page).toContain('defaultAgencyCode="TAMPA"');
    expect(page).toContain('highlightAgencyCode="TAMPA"');
    expect(page).toContain("floridaAccelaPortalHomeUrl('TAMPA')");
  });

  it('keeps DocketKite brand-first in the hero and omits hero cards', () => {
    expect(page).toContain('heroBrand');
    expect(page).toContain('Docket');
    expect(page).not.toContain('alertCard');
    expect(page).not.toContain('timelineCard');
  });

  it('is linked from footer nav for sitemap reachability', () => {
    expect(navItems.some((item) => item.href === '/tampa' && item.group === 'footer')).toBe(true);
  });
});
