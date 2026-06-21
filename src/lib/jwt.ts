import { jwtVerify, SignJWT } from 'jose';

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production');
}

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-only-insecure-secret'
);

export type JwtPayload = {
  id: number;
  email: string;
  name: string;
  role: string;
};

export async function createToken(payload: JwtPayload): Promise<string> {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET);
  return token;
}

export async function verifyToken(token: string): Promise<JwtPayload | null> {
  try {
    const verified = await jwtVerify(token, SECRET);
    return verified.payload as unknown as JwtPayload;
  } catch (err) {
    return null;
  }
}
