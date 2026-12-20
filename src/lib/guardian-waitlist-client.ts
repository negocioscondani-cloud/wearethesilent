const MESAYA_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const MESAYA_PROJECT_ID = 'mesaya-e9644';
const COLLECTION_NAME = 'guardian_tesoro_waitlist';

export interface GuardianWaitlistLead {
  id: string;
  name: string;
  email: string;
  childAgeRange: string;
  source: string;
  consentAccepted: boolean;
  marketingConsentAccepted: boolean;
  confirmationEmailSent: boolean;
  createdAtIso: string;
}

export async function registerInGuardianWaitlistClient(params: {
  name: string;
  email: string;
  childAgeRange: string;
  source: string;
  consentAccepted: boolean;
  marketingConsentAccepted: boolean;
}): Promise<{ ok: boolean; createdAtIso: string }> {
  const cleanName = params.name.trim();
  const cleanEmail = params.email.trim().toLowerCase();
  const childAgeRange = params.childAgeRange || '6 a 12 años';
  const docId = cleanEmail.replace(/[^a-z0-9@._-]/g, '_');
  const nowIso = new Date().toISOString();
  const docUrl = `https://firestore.googleapis.com/v1/projects/${MESAYA_PROJECT_ID}/databases/(default)/documents/${COLLECTION_NAME}/${encodeURIComponent(docId)}?key=${MESAYA_API_KEY}`;

  let existingFields: Record<string, any> = {};
  let existingCreatedAtIso = '';

  try {
    const getRes = await fetch(docUrl, { cache: 'no-store' });
    if (getRes.ok) {
      const existingDoc = await getRes.json();
      if (existingDoc?.fields) {
        existingFields = existingDoc.fields;
        existingCreatedAtIso =
          existingFields.createdAtIso?.stringValue || existingDoc.createTime || '';
      }
    }
  } catch {
    // ignore
  }

  const finalCreatedAtIso = existingCreatedAtIso || nowIso;

  try {
    const res = await fetch(docUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          ...existingFields,
          name: { stringValue: cleanName },
          email: { stringValue: cleanEmail },
          childAgeRange: { stringValue: childAgeRange },
          bookTitle: { stringValue: 'El Pequeño Guardián del Tesoro' },
          source: { stringValue: params.source },
          consentAccepted: { booleanValue: Boolean(params.consentAccepted) },
          marketingConsentAccepted: { booleanValue: Boolean(params.marketingConsentAccepted) },
          confirmationEmailSent: {
            booleanValue: Boolean(existingFields.confirmationEmailSent?.booleanValue),
          },
          createdAtIso: { stringValue: finalCreatedAtIso },
          updatedAtIso: { stringValue: nowIso },
        },
      }),
    });
    return { ok: res.ok, createdAtIso: finalCreatedAtIso };
  } catch {
    return { ok: false, createdAtIso: finalCreatedAtIso };
  }
}

export async function fetchGuardianWaitlistLeads(): Promise<GuardianWaitlistLead[]> {
  const leadsMap = new Map<string, GuardianWaitlistLead>();
  let pageToken = '';

  try {
    do {
      const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
      const res = await fetch(
        `https://firestore.googleapis.com/v1/projects/${MESAYA_PROJECT_ID}/databases/(default)/documents/${COLLECTION_NAME}?pageSize=300${tokenParam}&key=${MESAYA_API_KEY}`,
        { cache: 'no-store' }
      );
      if (!res.ok) break;
      const data = await res.json();
      const docs = Array.isArray(data.documents) ? data.documents : [];

      for (const docItem of docs) {
        const fields = docItem.fields || {};
        const email = String(fields.email?.stringValue || '').trim().toLowerCase();
        if (!email) continue;
        const docNameParts = String(docItem.name || '').split('/');
        const id = docNameParts[docNameParts.length - 1] || email;

        leadsMap.set(email, {
          id,
          name: String(fields.name?.stringValue || 'Sin nombre').trim(),
          email,
          childAgeRange: String(fields.childAgeRange?.stringValue || '6 a 12 años').trim(),
          source: String(fields.source?.stringValue || 'wearethesilent.com/guardian').trim(),
          consentAccepted:
            fields.consentAccepted?.booleanValue !== undefined
              ? Boolean(fields.consentAccepted.booleanValue)
              : true,
          marketingConsentAccepted:
            fields.marketingConsentAccepted?.booleanValue !== undefined
              ? Boolean(fields.marketingConsentAccepted.booleanValue)
              : true,
          confirmationEmailSent: Boolean(fields.confirmationEmailSent?.booleanValue),
          createdAtIso: String(
            fields.createdAtIso?.stringValue || docItem.createTime || ''
          ),
        });
      }

      pageToken = data.nextPageToken || '';
    } while (pageToken);
  } catch {
    // ignore
  }

  const list = Array.from(leadsMap.values());
  list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  return list;
}
