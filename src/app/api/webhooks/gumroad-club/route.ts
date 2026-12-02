import { NextResponse } from 'next/server';

const FIREBASE_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const FIREBASE_PROJECT_ID = 'mesaya-e9644';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

function normalizeDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'Club Wolski · Gumroad Membership Webhook',
    status: 'listening',
  });
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let payload: Record<string, string> = {};

    if (contentType.includes('application/json')) {
      const json = await req.json();
      Object.entries(json || {}).forEach(([k, v]) => {
        payload[k] = typeof v === 'string' ? v : JSON.stringify(v ?? '');
      });
    } else {
      // Gumroad Ping envía los datos como application/x-www-form-urlencoded
      const formText = await req.text();
      const params = new URLSearchParams(formText);
      params.forEach((value, key) => {
        payload[key] = value;
      });
    }

    const email = (payload.email || payload.purchaser_email || '').trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { ok: false, error: 'Missing email in Gumroad webhook payload' },
        { status: 400 }
      );
    }

    const fullName =
      (payload.full_name || payload.purchaser_name || email.split('@')[0]).trim();
    const resourceName = (payload.resource_name || 'sale').toLowerCase();
    const refunded = payload.refunded === 'true';
    const ended =
      Boolean(payload.ended_at) ||
      Boolean(payload.cancelled_at) ||
      resourceName.includes('ended') ||
      resourceName.includes('cancelled') ||
      resourceName.includes('refund');

    // Si es compra, renovación o reactivación -> active; si terminó/canceló/reembolsó -> inactive
    const status: 'active' | 'inactive' = refunded || ended ? 'inactive' : 'active';
    const docId = normalizeDocId(email);
    const nowIso = new Date().toISOString();
    const docUrl = `${FS_BASE}/club_wolski_members/${encodeURIComponent(docId)}?key=${FIREBASE_API_KEY}`;

    let joinedAtIso = nowIso;
    let existingAvatarUrl = '';
    try {
      const getRes = await fetch(docUrl, { cache: 'no-store' });
      if (getRes.ok) {
        const existing = await getRes.json();
        if (existing?.fields?.joinedAtIso?.stringValue) {
          joinedAtIso = existing.fields.joinedAtIso.stringValue;
        }
        if (existing?.fields?.avatarUrl?.stringValue) {
          existingAvatarUrl = existing.fields.avatarUrl.stringValue;
        }
      }
    } catch {
      // ignore
    }

    const fsRes = await fetch(docUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          email: { stringValue: email },
          name: { stringValue: fullName },
          avatarUrl: { stringValue: existingAvatarUrl },
          status: { stringValue: status },
          source: { stringValue: 'gumroad' },
          gumroadSubscriptionId: { stringValue: payload.subscription_id || '' },
          gumroadSaleId: { stringValue: payload.sale_id || '' },
          gumroadEvent: { stringValue: resourceName },
          joinedAtIso: { stringValue: joinedAtIso },
          updatedAtIso: { stringValue: nowIso },
        },
      }),
    });

    return NextResponse.json({
      ok: fsRes.ok,
      email,
      status,
      event: resourceName,
    });
  } catch (err) {
    console.error('[gumroad-club webhook] error:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to process Gumroad webhook' },
      { status: 500 }
    );
  }
}
