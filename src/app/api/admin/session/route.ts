import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthenticated,
} from '@/lib/admin-auth';

const FIREBASE_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const ALLOWED_ADMIN_EMAILS = [
  'studioboomcr@gmail.com',
  'vivienne@wearethesilent.com',
];

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ ok: true, authenticated });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const idToken = String(body?.idToken || '').trim();

    if (!idToken) {
      return NextResponse.json(
        { ok: false, error: 'Falta el token de autenticación.' },
        { status: 400 }
      );
    }

    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        cache: 'no-store',
      }
    );

    if (!verifyRes.ok) {
      return NextResponse.json(
        { ok: false, error: 'Sesión de Firebase inválida o expirada.' },
        { status: 401 }
      );
    }

    const verifyData = await verifyRes.json();
    const userEmail = String(verifyData?.users?.[0]?.email || '')
      .trim()
      .toLowerCase();

    if (!userEmail || !ALLOWED_ADMIN_EMAILS.includes(userEmail)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Este correo no tiene permiso de administrador.',
        },
        { status: 403 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ ok: true, authenticated: true, email: userEmail });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No se pudo verificar la autenticación.' },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
