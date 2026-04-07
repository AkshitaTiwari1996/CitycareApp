import { NextResponse } from 'next/server';
import { z } from 'zod';
import db from '@/lib/db';
import crypto from 'crypto';
import { signJwtToken } from '@/lib/auth';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = LoginSchema.parse(body);
    
    const hash = crypto.createHash('sha256').update(password).digest('hex');
    
    const [rows]: any = await db.execute(
        'SELECT user_id, password_hash, role FROM Users WHERE email = ?',
        [email]
    );
    
    if (rows.length === 0 || rows[0].password_hash !== hash) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    
    const user = rows[0];
    const token = signJwtToken({ userId: user.user_id, role: user.role });
    
    const response = NextResponse.json({ 
        message: 'Login successful',
        token,
        userId: user.user_id,
        role: user.role
    }, { status: 200 });
    
    // Set HTTP-Only cookie for UI middleware parsing
    response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 15, // 15 mins matching JWT
        path: '/',
    });
    
    return response;
    
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    // MySQL connection errors
    if (error?.code === 'ECONNREFUSED' || error?.code === 'ER_ACCESS_DENIED_ERROR' || error?.code === 'ER_BAD_DB_ERROR') {
      return NextResponse.json({ error: 'Database not reachable. Make sure MySQL is running and the citycare database exists.' }, { status: 503 });
    }
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
