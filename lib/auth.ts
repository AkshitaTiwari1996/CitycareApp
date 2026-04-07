import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export async function verifyJwtToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as { userId: string; role: string; [key: string]: any };
  } catch (error) {
    return null;
  }
}

export function signJwtToken(payload: { userId: string; role: string }) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: 900 });
}
