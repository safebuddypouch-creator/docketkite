// @polsia:user-owned — per-app content for /llms.txt (route.ts is
// framework-owned). Applied only when the deploy is indexable (SEO_INDEXABLE).
//
// The SHAPE (types) is framework-owned in src/lib/llms.ts; here you declare the
// VALUE. The `## Pages` list is generated for you from the public
// routes in src/lib/nav.ts + src/lib/seo-routes.ts — enrich it here with an
// intro, per-page descriptions, extra curated sections, and an `## Optional`
// section. Example:
//
//   export const llmsConfig: LlmsConfig = {
//     intro: 'Acme helps teams ship faster with a hosted CI pipeline.',
//     pageDescriptions: {
//       '/': 'Product overview and sign-up.',
//       '/pricing': 'Plans, limits, and pricing.',
//     },
//     sections: [
//       {
//         title: 'Docs',
//         links: [
//           { label: 'API reference', href: '/docs/api', description: 'REST endpoints.' },
//           { label: 'Status', href: 'https://status.acme.com' }, // external URL, kept as-is
//         ],
//       },
//     ],
//     optional: [{ label: 'Changelog', href: '/changelog' }],
//   };
import type { LlmsConfig } from '@/lib/llms';

// /llms.txt 404s unless the deploy is indexable. The public site is.
// The route reads the flag on each request, after this module loads.
if (process.env.SEO_INDEXABLE !== 'true' && process.env.SEO_INDEXABLE !== 'false') {
  process.env.SEO_INDEXABLE = 'true';
}

export const llmsConfig: LlmsConfig = {
  intro:
    'DocketKite is for residential remodeling teams checking Florida Accela Building permits. A team member starts each check of a linked public Accela record from a supported Florida agency. DocketKite stores that publicly visible record status. Checks are not scheduled, do not read applicant-only files, and do not send SMS. Background monitoring is unavailable.',
  pageDescriptions: {
    '/': 'Overview of on-demand State of Florida Accela permit checks for remodeling teams.',
    '/tampa':
      'Meta Tampa campaign landing for City of Tampa Accela remodel permit tracking, with signup UTM parameters.',
    '/pricing':
      'Shared 30-day setup window and the $299 per month team subscription. Permit records and PDF downloads require a verified active subscription.',
    '/compare':
      'What Florida Accela public portals show, and what an on-demand DocketKite check can read from them.',
    '/contact':
      'Contact form for questions about State of Florida Accela permit checks and the team workflow.',
    '/faq':
      'Answers about saved permit status, the latest saved monitoring outcome, and assigning a project manager on the same team.',
  },
};
