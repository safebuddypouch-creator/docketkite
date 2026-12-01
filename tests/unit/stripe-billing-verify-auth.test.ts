// @polsia:user-owned — auth gate on GET /api/stripe-billing/verify.
// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  findFirst: vi.fn(),
  verifyCheckoutSession: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/require-auth', () => ({ requireAuth: mocks.requireAuth }));
vi.mock('@/lib/db', () => ({
  prisma: {
    teamCheckout: {
      findFirst: mocks.findFirst,
    },
  },
}));
vi.mock('@/lib/stripe-billing/client', () => ({
  StripeBillingConfigurationError: class StripeBillingConfigurationError extends Error {},
  verifyCheckoutSession: mocks.verifyCheckoutSession,
}));

import { GET } from '@/app/api/stripe-billing/verify/route';

describe('stripe-billing verify auth gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when unauthenticated', async () => {
    mocks.requireAuth.mockRejectedValue(Response.json({ error: 'Unauthorized' }, { status: 401 }));
    const res = await GET(
      new Request('http://localhost/api/stripe-billing/verify?session_id=cs_test_1'),
    );
    expect(res.status).toBe(401);
    expect(mocks.verifyCheckoutSession).not.toHaveBeenCalled();
  });

  it('returns 404 when the session is not owned by the caller', async () => {
    mocks.requireAuth.mockResolvedValue({ id: 'user-1', email: 'ada@example.test' });
    mocks.findFirst.mockResolvedValue(null);
    const res = await GET(
      new Request('http://localhost/api/stripe-billing/verify?session_id=cs_test_1'),
    );
    expect(res.status).toBe(404);
    expect(mocks.verifyCheckoutSession).not.toHaveBeenCalled();
  });

  it('returns verified without payment fields for an owned session', async () => {
    mocks.requireAuth.mockResolvedValue({ id: 'user-1', email: 'ada@example.test' });
    mocks.findFirst.mockResolvedValue({ id: 'checkout-1' });
    mocks.verifyCheckoutSession.mockResolvedValue({
      verified: true,
      payment: { customer_email: 'ada@example.test', gross_amount_usd: 299 },
    });
    const res = await GET(
      new Request('http://localhost/api/stripe-billing/verify?session_id=cs_test_1'),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ verified: true });
  });
});
