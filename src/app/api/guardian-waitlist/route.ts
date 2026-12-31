import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { fetchGuardianWaitlistLeads } from '@/lib/guardian-waitlist-client';

const FIREBASE_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const FIREBASE_PROJECT_ID = 'mesaya-e9644';
const COLLECTION_NAME = 'guardian_tesoro_waitlist';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: 'No autorizado.' },
      { status: 401 }
    );
  }
  const leads = await fetchGuardianWaitlistLeads();
  return NextResponse.json({ ok: true, leads });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const childAgeRange = String(body.childAgeRange || '6 a 12 años').trim();
    const source = String(body.source || 'wearethesilent.com/guardian').trim();
    const consentAccepted = Boolean(body.consentAccepted);
    const marketingConsentAccepted = Boolean(body.marketingConsentAccepted);

    if (!name || !email) {
      return NextResponse.json(
        { ok: false, error: 'Nombre y correo son obligatorios.' },
        { status: 400 }
      );
    }

    if (!consentAccepted || !marketingConsentAccepted) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Debes aceptar el consentimiento para recibir el correo de confirmación y comunicaciones del equipo de Vivienne.',
        },
        { status: 400 }
      );
    }

    const docId = email.replace(/[^a-z0-9@._-]/g, '_');
    const nowIso = new Date().toISOString();
    const docUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${COLLECTION_NAME}/${encodeURIComponent(docId)}?key=${FIREBASE_API_KEY}`;

    let existingFields: Record<string, any> = {};
    try {
      const getRes = await fetch(docUrl, { cache: 'no-store' });
      if (getRes.ok) {
        const existingDoc = await getRes.json();
        if (existingDoc?.fields) {
          existingFields = existingDoc.fields;
        }
      }
    } catch {
      // ignore
    }

    const finalCreatedAtIso = existingFields.createdAtIso?.stringValue || nowIso;

    let firestoreSaved = false;
    try {
      const fsRes = await fetch(docUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            ...existingFields,
            name: { stringValue: name },
            email: { stringValue: email },
            childAgeRange: { stringValue: childAgeRange },
            bookTitle: { stringValue: 'El Pequeño Guardián del Tesoro' },
            source: { stringValue: source },
            consentAccepted: { booleanValue: true },
            marketingConsentAccepted: { booleanValue: true },
            confirmationEmailSent: {
              booleanValue: Boolean(existingFields.confirmationEmailSent?.booleanValue),
            },
            createdAtIso: { stringValue: finalCreatedAtIso },
            updatedAtIso: { stringValue: nowIso },
          },
        }),
      });
      if (fsRes.ok) {
        firestoreSaved = true;
      }
    } catch {
      // ignore
    }

    return NextResponse.json({
      ok: true,
      savedInFirebase: firestoreSaved,
      collection: COLLECTION_NAME,
      entry: {
        id: docId,
        name,
        email,
        childAgeRange,
        createdAtIso: finalCreatedAtIso,
      },
    });
  } catch (err) {
    console.error('[guardian-waitlist] error:', err);
    return NextResponse.json(
      { ok: false, error: 'No se pudo procesar tu registro.' },
      { status: 500 }
    );
  }
}
