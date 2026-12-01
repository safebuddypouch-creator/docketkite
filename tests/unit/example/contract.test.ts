// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExampleCreate, ExampleItem, ExampleList } from '@/lib/contracts/example';

// Neutralize server-only so the route handler can be unit-tested directly.
vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  sameOrigin: vi.fn(() => true),
  findUnique: vi.fn(),
  update: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findUnique: mocks.findUnique,
      update: mocks.update,
      updateMany: mocks.updateMany,
    },
  },
}));
vi.mock('@/lib/require-auth', () => ({ requireAuth: mocks.requireAuth }));
vi.mock('@/lib/same-origin', () => ({ sameOrigin: mocks.sameOrigin }));

describe('example shared contract', () => {
  it('ExampleCreate rejects an empty name and accepts a valid one', () => {
    expect(ExampleCreate.safeParse({ name: '' }).success).toBe(false);
    expect(ExampleCreate.safeParse({ name: 'Acme' }).success).toBe(true);
  });

  it('ExampleItem requires the server-generated id on top of the create fields', () => {
    expect(ExampleItem.safeParse({ name: 'Acme' }).success).toBe(false);
    expect(ExampleItem.safeParse({ id: 'x1', name: 'Acme' }).success).toBe(true);
  });

  it('ExampleList wraps an array of items and rejects id-less records', () => {
    expect(ExampleList.safeParse({ items: [] }).success).toBe(true);
    expect(ExampleList.safeParse({ items: [{ id: 'x1', name: 'Acme' }] }).success).toBe(true);
    expect(ExampleList.safeParse({ items: [{ name: 'Acme' }] }).success).toBe(false);
  });
});

describe('example route handler branches', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.sameOrigin.mockReturnValue(true);
    mocks.requireAuth.mockResolvedValue({
      id: 'user-1',
      name: 'Ada',
      email: 'ada@example.test',
      role: 'user',
    });
  });

  it('GET returns 401 when unauthenticated', async () => {
    mocks.requireAuth.mockRejectedValue(Response.json({ error: 'Unauthorized' }, { status: 401 }));
    const { GET } = await import('@/app/api/example/route');
    const res = await GET(new Request('http://localhost/api/example'));
    expect(res.status).toBe(401);
  });

  it('GET returns the example list envelope for a signed-in caller', async () => {
    const { GET } = await import('@/app/api/example/route');
    const res = await GET(new Request('http://localhost/api/example'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ items: expect.any(Array) });
    expect(ExampleList.safeParse(body).success).toBe(true);
  });

  it('POST refuses cross-origin requests', async () => {
    mocks.sameOrigin.mockReturnValue(false);
    const { POST } = await import('@/app/api/example/route');
    const res = await POST(
      new Request('http://localhost/api/example', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Acme' }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it('POST creates an item and GET includes it', async () => {
    const { GET, POST } = await import('@/app/api/example/route');
    const created = await POST(
      new Request('http://localhost/api/example', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: 'Acme' }),
      }),
    );
    expect(created.status).toBe(201);
    const item = await created.json();
    expect(ExampleItem.safeParse(item).success).toBe(true);
    expect(item.name).toBe('Acme');

    const listed = await GET(new Request('http://localhost/api/example'));
    expect(listed.status).toBe(200);
    const body = await listed.json();
    expect(body.items.some((row: { id: string }) => row.id === item.id)).toBe(true);
  });

  it('POST returns field errors for an empty name', async () => {
    const { POST } = await import('@/app/api/example/route');
    const res = await POST(
      new Request('http://localhost/api/example', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: '' }),
      }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ errors: { name: 'Name is required' } });
  });
});

describe('example-secure route handler branches', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.sameOrigin.mockReturnValue(true);
    mocks.requireAuth.mockResolvedValue({
      id: 'user-1',
      name: 'Ada',
      email: 'ada@example.test',
      role: 'user',
    });
  });

  it('GET returns 401 when unauthenticated', async () => {
    mocks.requireAuth.mockRejectedValue(Response.json({ error: 'Unauthorized' }, { status: 401 }));
    const { GET } = await import('@/app/api/example-secure/route');
    const res = await GET(new Request('http://localhost/api/example-secure'));
    expect(res.status).toBe(401);
  });

  it('GET returns only the signed-in caller row', async () => {
    mocks.findUnique.mockResolvedValue({
      id: 'user-1',
      name: 'Ada',
      email: 'ada@example.test',
      role: 'user',
    });
    const { GET } = await import('@/app/api/example-secure/route');
    const res = await GET(new Request('http://localhost/api/example-secure'));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      data: {
        id: 'user-1',
        name: 'Ada',
        email: 'ada@example.test',
        role: 'user',
      },
    });
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      select: { id: true, name: true, email: true, role: true },
    });
  });

  it('POST refuses cross-origin requests', async () => {
    mocks.sameOrigin.mockReturnValue(false);
    const { POST } = await import('@/app/api/example-secure/route');
    const res = await POST(
      new Request('http://localhost/api/example-secure', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Ada Lovelace' }),
      }),
    );
    expect(res.status).toBe(403);
    expect(mocks.requireAuth).not.toHaveBeenCalled();
  });

  it('POST updates the caller profile name', async () => {
    mocks.update.mockResolvedValue({ id: 'user-1', name: 'Ada Lovelace' });
    const { POST } = await import('@/app/api/example-secure/route');
    const res = await POST(
      new Request('http://localhost/api/example-secure', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: 'Ada Lovelace' }),
      }),
    );
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ data: { id: 'user-1', name: 'Ada Lovelace' } });
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { name: 'Ada Lovelace' },
      select: { id: true, name: true },
    });
  });

  it('POST rejects an empty name', async () => {
    const { POST } = await import('@/app/api/example-secure/route');
    const res = await POST(
      new Request('http://localhost/api/example-secure', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: '   ' }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it('PATCH updates the caller with an owner-scoped where', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 });
    const { PATCH } = await import('@/app/api/example-secure/route');
    const res = await PATCH(
      new Request('http://localhost/api/example-secure', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: 'Ada L.' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { name: 'Ada L.' },
    });
  });

  it('PATCH returns 404 when the owner-scoped update matches no row', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });
    const { PATCH } = await import('@/app/api/example-secure/route');
    const res = await PATCH(
      new Request('http://localhost/api/example-secure', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', origin: 'http://localhost' },
        body: JSON.stringify({ name: 'Ada L.' }),
      }),
    );
    expect(res.status).toBe(404);
  });
});
