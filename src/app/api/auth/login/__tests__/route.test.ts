/**
 * @jest-environment node
 *
 * Test file for POST /api/auth/login
 * Covers validation, invalid credentials, and a successful login.
 */

import { NextRequest } from 'next/server';
import { POST } from '../route';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('@/lib/auth', () => ({
  comparePassword: jest.fn(),
}));

jest.mock('@/lib/jwt', () => ({
  createToken: jest.fn().mockResolvedValue('mock-jwt-token'),
}));

import { prisma } from '@/lib/prisma';
import { comparePassword } from '@/lib/auth';

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

describe('POST /api/auth/login', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('rejects a missing password', async () => {
    const response = await POST(makeRequest({ email: 'test@test.com' }));
    expect(response.status).toBe(400);
  });

  it('rejects an invalid email format', async () => {
    const response = await POST(makeRequest({ email: 'not-an-email', password: 'secret123' }));
    expect(response.status).toBe(400);
  });

  it('returns 401 when the user does not exist', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await POST(makeRequest({ email: 'test@test.com', password: 'secret123' }));
    expect(response.status).toBe(401);
  });

  it('returns 401 when the password is wrong', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'test@test.com',
      name: 'Test User',
      role: 'citizen',
      passwordHash: 'hashed',
    });
    (comparePassword as jest.Mock).mockResolvedValue(false);

    const response = await POST(makeRequest({ email: 'test@test.com', password: 'wrong' }));
    expect(response.status).toBe(401);
  });

  it('returns a token and user on success', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'test@test.com',
      name: 'Test User',
      role: 'citizen',
      passwordHash: 'hashed',
    });
    (comparePassword as jest.Mock).mockResolvedValue(true);

    const response = await POST(makeRequest({ email: 'test@test.com', password: 'secret123' }));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.token).toBe('mock-jwt-token');
    expect(data.user.email).toBe('test@test.com');
  });
});
