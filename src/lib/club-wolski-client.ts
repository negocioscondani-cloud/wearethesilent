const MESAYA_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const MESAYA_PROJECT_ID = 'mesaya-e9644';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${MESAYA_PROJECT_ID}/databases/(default)/documents`;

export type PostCategory = 'Anuncios' | 'Debate del Episodio' | 'Preguntas' | 'Logros';

export interface ClubMember {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  status: 'active' | 'inactive';
  source: string;
  joinedAtIso: string;
  updatedAtIso: string;
}

export interface ClubPost {
  id: string;
  authorName: string;
  authorEmail: string;
  authorAvatar?: string;
  isAdmin: boolean;
  category: PostCategory;
  title: string;
  body: string;
  pinned: boolean;
  likes: number;
  likedBy: string[];
  createdAtIso: string;
}

export interface ClubComment {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  authorAvatar?: string;
  isAdmin: boolean;
  body: string;
  createdAtIso: string;
}

export interface ClubEpisode {
  id: string;
  number: string;
  title: string;
  topic: string;
  duration: string;
  audioUrl: string;
  summary: string;
  releaseDate: string; // YYYY-MM-DD (hoy o anterior = publicado; futuro = programado)
  publishedAtIso: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  dateText: string;
  timeText: string;
  category: string;
  description: string;
  linkUrl: string;
  createdAtIso: string;
}

export function normalizeDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
}

// ---------- MEMBERS ----------
export async function getClubMemberByEmail(email: string): Promise<ClubMember | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  const docId = normalizeDocId(clean);
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_members/${encodeURIComponent(docId)}?key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const f = data.fields || {};
    return {
      id: docId,
      email: f.email?.stringValue || clean,
      name: f.name?.stringValue || clean.split('@')[0],
      avatarUrl: f.avatarUrl?.stringValue || '',
      status: f.status?.stringValue === 'active' ? 'active' : 'inactive',
      source: f.source?.stringValue || 'gumroad',
      joinedAtIso: f.joinedAtIso?.stringValue || data.createTime || '',
      updatedAtIso: f.updatedAtIso?.stringValue || data.updateTime || '',
    };
  } catch {
    return null;
  }
}

export async function fetchAllClubMembers(): Promise<ClubMember[]> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_members?pageSize=300&key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const list: ClubMember[] = docs
      .filter((d: any) => !String(d.name || '').endsWith('/vivienne_ai_config') && !d.fields?.isInternalConfig?.booleanValue)
      .map((d: any) => {
      const f = d.fields || {};
      const parts = String(d.name || '').split('/');
      const id = parts[parts.length - 1] || '';
      return {
        id,
        email: f.email?.stringValue || id,
        name: f.name?.stringValue || 'Miembro',
        avatarUrl: f.avatarUrl?.stringValue || '',
        status: f.status?.stringValue === 'active' ? 'active' : 'inactive',
        source: f.source?.stringValue || 'gumroad',
        joinedAtIso: f.joinedAtIso?.stringValue || d.createTime || '',
        updatedAtIso: f.updatedAtIso?.stringValue || d.updateTime || '',
      };
    });
    list.sort((a, b) => (b.updatedAtIso || '').localeCompare(a.updatedAtIso || ''));
    return list;
  } catch {
    return [];
  }
}

export async function upsertClubMember(params: {
  email: string;
  name: string;
  status: 'active' | 'inactive';
  source?: string;
  avatarUrl?: string;
}): Promise<boolean> {
  const cleanEmail = params.email.trim().toLowerCase();
  const docId = normalizeDocId(cleanEmail);
  const nowIso = new Date().toISOString();
  const existing = await getClubMemberByEmail(cleanEmail);
  const finalAvatar =
    params.avatarUrl !== undefined ? params.avatarUrl : existing?.avatarUrl || '';
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_members/${encodeURIComponent(docId)}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            email: { stringValue: cleanEmail },
            name: { stringValue: params.name.trim() || existing?.name || cleanEmail.split('@')[0] },
            avatarUrl: { stringValue: finalAvatar },
            status: { stringValue: params.status },
            source: { stringValue: params.source || existing?.source || 'manual' },
            joinedAtIso: { stringValue: existing?.joinedAtIso || nowIso },
            updatedAtIso: { stringValue: nowIso },
          },
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateMemberProfile(params: {
  email: string;
  name: string;
  avatarUrl: string;
}): Promise<boolean> {
  const existing = await getClubMemberByEmail(params.email);
  return upsertClubMember({
    email: params.email,
    name: params.name,
    avatarUrl: params.avatarUrl,
    status: existing?.status || 'active',
    source: existing?.source || 'profile',
  });
}

// ---------- FEED POSTS ----------
export async function fetchClubPosts(): Promise<ClubPost[]> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_posts?pageSize=200&key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const list: ClubPost[] = docs.map((d: any) => {
      const f = d.fields || {};
      const parts = String(d.name || '').split('/');
      const likedByArr: string[] = Array.isArray(f.likedBy?.arrayValue?.values)
        ? f.likedBy.arrayValue.values
            .map((v: any) => String(v?.stringValue || '').trim().toLowerCase())
            .filter(Boolean)
        : [];
      const uniqueLikedBy = Array.from(new Set(likedByArr));
      return {
        id: parts[parts.length - 1] || '',
        authorName: f.authorName?.stringValue || 'Miembro',
        authorEmail: f.authorEmail?.stringValue || '',
        authorAvatar: f.authorAvatar?.stringValue || '',
        isAdmin: Boolean(f.isAdmin?.booleanValue),
        category: (f.category?.stringValue as PostCategory) || 'Preguntas',
        title: f.title?.stringValue || '',
        body: f.body?.stringValue || '',
        pinned: Boolean(f.pinned?.booleanValue),
        likes: uniqueLikedBy.length > 0 ? uniqueLikedBy.length : Number(f.likes?.integerValue || 0),
        likedBy: uniqueLikedBy,
        createdAtIso: f.createdAtIso?.stringValue || d.createTime || '',
      };
    });
    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
    });
    return list;
  } catch {
    return [];
  }
}

export async function createClubPost(
  post: Omit<ClubPost, 'id' | 'likes' | 'likedBy' | 'createdAtIso'>
): Promise<ClubPost | null> {
  const id = `post_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAtIso = new Date().toISOString();
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_posts/${id}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            authorName: { stringValue: post.authorName },
            authorEmail: { stringValue: post.authorEmail },
            authorAvatar: { stringValue: post.authorAvatar || '' },
            isAdmin: { booleanValue: post.isAdmin },
            category: { stringValue: post.category },
            title: { stringValue: post.title },
            body: { stringValue: post.body },
            pinned: { booleanValue: post.pinned },
            likes: { integerValue: '0' },
            likedBy: { arrayValue: { values: [] } },
            createdAtIso: { stringValue: createdAtIso },
          },
        }),
      }
    );
    if (!res.ok) return null;
    return { ...post, id, likes: 0, likedBy: [], createdAtIso };
  } catch {
    return null;
  }
}

export async function updatePostLikesOrPin(post: ClubPost): Promise<boolean> {
  const uniqueLikedBy = Array.from(
    new Set((post.likedBy || []).map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_posts/${encodeURIComponent(post.id)}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            authorName: { stringValue: post.authorName },
            authorEmail: { stringValue: post.authorEmail },
            authorAvatar: { stringValue: post.authorAvatar || '' },
            isAdmin: { booleanValue: post.isAdmin },
            category: { stringValue: post.category },
            title: { stringValue: post.title },
            body: { stringValue: post.body },
            pinned: { booleanValue: post.pinned },
            likes: { integerValue: String(uniqueLikedBy.length) },
            likedBy: {
              arrayValue: {
                values: uniqueLikedBy.map((email) => ({ stringValue: email })),
              },
            },
            createdAtIso: { stringValue: post.createdAtIso },
          },
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

// ---------- COMMENTS ----------
export async function fetchClubComments(): Promise<ClubComment[]> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_comments?pageSize=300&key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const list: ClubComment[] = docs.map((d: any) => {
      const f = d.fields || {};
      const parts = String(d.name || '').split('/');
      return {
        id: parts[parts.length - 1] || '',
        postId: f.postId?.stringValue || '',
        authorName: f.authorName?.stringValue || 'Miembro',
        authorEmail: f.authorEmail?.stringValue || '',
        authorAvatar: f.authorAvatar?.stringValue || '',
        isAdmin: Boolean(f.isAdmin?.booleanValue),
        body: f.body?.stringValue || '',
        createdAtIso: f.createdAtIso?.stringValue || d.createTime || '',
      };
    });
    list.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
    return list;
  } catch {
    return [];
  }
}

export async function createClubComment(
  comment: Omit<ClubComment, 'id' | 'createdAtIso'>
): Promise<ClubComment | null> {
  const id = `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAtIso = new Date().toISOString();
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_comments/${id}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            postId: { stringValue: comment.postId },
            authorName: { stringValue: comment.authorName },
            authorEmail: { stringValue: comment.authorEmail },
            authorAvatar: { stringValue: comment.authorAvatar || '' },
            isAdmin: { booleanValue: comment.isAdmin },
            body: { stringValue: comment.body },
            createdAtIso: { stringValue: createdAtIso },
          },
        }),
      }
    );
    if (!res.ok) return null;
    return { ...comment, id, createdAtIso };
  } catch {
    return null;
  }
}

// ---------- AULA (BIWEEKLY LONG EPISODES) ----------
export async function fetchClubEpisodes(): Promise<ClubEpisode[]> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_episodes?pageSize=100&key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const list: ClubEpisode[] = docs.map((d: any) => {
      const f = d.fields || {};
      const parts = String(d.name || '').split('/');
      const publishedAtIso = f.publishedAtIso?.stringValue || d.createTime || '';
      return {
        id: parts[parts.length - 1] || '',
        number: f.number?.stringValue || '01',
        title: f.title?.stringValue || '',
        topic: f.topic?.stringValue || 'Episodio Quincenal',
        duration: f.duration?.stringValue || '20 min',
        audioUrl: f.audioUrl?.stringValue || '',
        summary: f.summary?.stringValue || '',
        releaseDate:
          f.releaseDate?.stringValue || (publishedAtIso ? publishedAtIso.slice(0, 10) : ''),
        publishedAtIso,
      };
    });
    list.sort((a, b) => {
      const dateCmp = (b.releaseDate || '').localeCompare(a.releaseDate || '');
      if (dateCmp !== 0) return dateCmp;
      return (b.publishedAtIso || '').localeCompare(a.publishedAtIso || '');
    });
    return list;
  } catch {
    return [];
  }
}

export async function createClubEpisode(
  ep: Omit<ClubEpisode, 'id' | 'publishedAtIso'>
): Promise<ClubEpisode | null> {
  const id = `ep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const publishedAtIso = new Date().toISOString();
  const releaseDate = ep.releaseDate || publishedAtIso.slice(0, 10);
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_episodes/${id}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            number: { stringValue: ep.number },
            title: { stringValue: ep.title },
            topic: { stringValue: ep.topic },
            duration: { stringValue: ep.duration },
            audioUrl: { stringValue: ep.audioUrl },
            summary: { stringValue: ep.summary },
            releaseDate: { stringValue: releaseDate },
            publishedAtIso: { stringValue: publishedAtIso },
          },
        }),
      }
    );
    if (!res.ok) return null;
    return { ...ep, id, releaseDate, publishedAtIso };
  } catch {
    return null;
  }
}

export async function updateClubEpisodeReleaseDate(
  ep: ClubEpisode,
  newReleaseDate: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_episodes/${encodeURIComponent(ep.id)}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            number: { stringValue: ep.number },
            title: { stringValue: ep.title },
            topic: { stringValue: ep.topic },
            duration: { stringValue: ep.duration },
            audioUrl: { stringValue: ep.audioUrl },
            summary: { stringValue: ep.summary },
            releaseDate: { stringValue: newReleaseDate },
            publishedAtIso: { stringValue: ep.publishedAtIso },
          },
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteClubEpisode(id: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_episodes/${encodeURIComponent(id)}?key=${MESAYA_API_KEY}`,
      { method: 'DELETE' }
    );
    return res.ok;
  } catch {
    return false;
  }
}

// ---------- CALENDARIO ----------
export async function fetchClubEvents(): Promise<ClubEvent[]> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_events?pageSize=100&key=${MESAYA_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const list: ClubEvent[] = docs.map((d: any) => {
      const f = d.fields || {};
      const parts = String(d.name || '').split('/');
      return {
        id: parts[parts.length - 1] || '',
        title: f.title?.stringValue || '',
        dateText: f.dateText?.stringValue || '',
        timeText: f.timeText?.stringValue || '',
        category: f.category?.stringValue || 'Estreno Quincenal',
        description: f.description?.stringValue || '',
        linkUrl: f.linkUrl?.stringValue || '',
        createdAtIso: f.createdAtIso?.stringValue || d.createTime || '',
      };
    });
    list.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
    return list;
  } catch {
    return [];
  }
}

export async function createClubEvent(
  ev: Omit<ClubEvent, 'id' | 'createdAtIso'>
): Promise<ClubEvent | null> {
  const id = `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const createdAtIso = new Date().toISOString();
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_events/${id}?key=${MESAYA_API_KEY}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            title: { stringValue: ev.title },
            dateText: { stringValue: ev.dateText },
            timeText: { stringValue: ev.timeText },
            category: { stringValue: ev.category },
            description: { stringValue: ev.description },
            linkUrl: { stringValue: ev.linkUrl },
            createdAtIso: { stringValue: createdAtIso },
          },
        }),
      }
    );
    if (!res.ok) return null;
    return { ...ev, id, createdAtIso };
  } catch {
    return null;
  }
}
