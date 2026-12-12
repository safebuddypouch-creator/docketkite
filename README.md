# DocketKite

State of Florida Accela permit checks for residential remodeling teams.

DocketKite records publicly visible status from manually started Accela checks
across supported Florida counties and cities. Background monitoring and SMS
remain unavailable.

## Stack

- Next.js App Router + Prisma + Better Auth
- Stripe Billing for team plans
- Resend for product email
- Deploy manifest: `polsia.toml` (platform filename; app branding is DocketKite)

## Local development

```bash
npm install
SKIP_ENV_VALIDATION=1 npm run dev
```

Required in production: `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, plus auth/billing
secrets as configured. Owner bootstrap reads `DOCKETKITE_OWNER_EMAIL` /
`DOCKETKITE_OWNER_ACCESS_CODE` (legacy `POLSIA_OWNER_*` still accepted).

Not bound as app secrets (site runs without them; features stay off or use
local/mock fallbacks): `GOOGLE_SIGNIN_CLIENT_SECRET`, `POLSIA_API_KEY`,
`POLSIA_API_TOKEN`, `POLSIA_ANALYTICS_POSTHOG_TOKEN` (and any `DOCKETKITE_*`
renames of those). Google sign-in stays optional when a local client secret is
set; product paths no longer read the three Polsia API/analytics tokens.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local Next server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | Biome |
| `npm run test` | Vitest |

## Ownership

This app was generated from a Polsia Next template. Framework ownership still
lives under `.polsia/` and `@polsia:` source banners — do not hand-edit
`.polsia/installed.json` or `.polsia/ownership.json`. Product code and copy are
DocketKite-owned.
