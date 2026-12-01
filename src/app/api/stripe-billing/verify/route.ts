// @polsia:framework-owned - DO NOT EDIT. Code installed by polsia/modules/stripe-billing@0.9.0.
//
// Security override (app): GET /api/stripe-billing/verify requires a signed-in
// purchaser and only verifies a Stripe session the caller owns. The public
// success-page contract without auth exposed payment metadata to anyone with a
// session id — that surface is closed here. Prefer /api/team-checkout/verify for
// the product checkout flow.

import 'server-only';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, type SessionUser } from '@/lib/require-auth';
import {
  StripeBillingConfigurationError,
  verifyCheckoutSession,
} from '@/lib/stripe-billing/client';
import { checkoutSessionQuerySchema } from '@/lib/stripe-billing/schema';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  let user: SessionUser;
  try {
    user = await requireAuth(req);
  } catch (response) {
    return response as Response;
  }

  const url = new URL(req.url);
  const sessionId =
    url.searchParams.get('session_id') ?? url.searchParams.get('checkout_session_id') ?? '';
  const result = checkoutSessionQuerySchema.safeParse({ session_id: sessionId });

  if (!result.success) {
    return NextResponse.json(
      { verified: false, error: result.error.flatten().fieldErrors.session_id?.[0] },
      { status: 400 },
    );
  }

  const ownedCheckout = await prisma.teamCheckout.findFirst({
    where: { stripeSessionId: result.data.session_id, userId: user.id },
    select: { id: true },
  });
  if (!ownedCheckout) {
    return NextResponse.json({ verified: false, error: 'checkout_not_found' }, { status: 404 });
  }

  try {
    const verification = await verifyCheckoutSession({ sessionId: result.data.session_id });
    // Authenticated callers still only receive the boolean + error — not payment
    // identity fields — unless verification failed with a message.
    return NextResponse.json({
      verified: verification.verified,
      ...(verification.error !== undefined ? { error: verification.error } : {}),
    });
  } catch (err) {
    if (err instanceof StripeBillingConfigurationError) {
      return NextResponse.json(
        { verified: false, error: 'stripe_billing_not_configured' },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { verified: false, error: 'payment_verification_failed' },
      { status: 502 },
    );
  }
}
