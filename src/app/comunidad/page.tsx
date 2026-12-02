'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  Heart,
  Lock,
  LogOut,
  MessageSquare,
  Pin,
  Play,
  Plus,
  Send,
  Shield,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ClubComment,
  ClubEpisode,
  ClubEvent,
  ClubMember,
  ClubPost,
  PostCategory,
  createClubComment,
  createClubEpisode,
  createClubEvent,
  createClubPost,
  deleteClubEpisode,
  fetchAllClubMembers,
  fetchClubComments,
  fetchClubEpisodes,
  fetchClubEvents,
  fetchClubPosts,
  getClubMemberByEmail,
  updateClubEpisodeReleaseDate,
  updateMemberProfile,
  updatePostLikesOrPin,
  upsertClubMember,
} from '@/lib/club-wolski-client';

const GUMROAD_CLUB_URL = 'https://viviennewolski.gumroad.com/l/ClubWolski';
const WEBHOOK_URL = 'https://wearethesilent.com/api/webhooks/gumroad-club';
const SESSION_KEY = 'club_wolski_session_v1';
const COMPLETED_EPS_KEY = 'club_wolski_completed_eps_v1';
const ADMIN_PASSWORDS = ['Vivienne2026!', 'vivienne2026', 'Wolski2026!'];

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vivienne_waitlist/{docId} {
      allow create, update: if request.resource.data.email is string
                            && request.resource.data.name is string;
      allow read: if true;
      allow delete: if false;
    }

    // Comunidad Club Wolski (Feed, Aula, Calendario y Miembros)
    match /club_wolski_members/{docId} {
      allow read, write: if true;
    }
    match /club_wolski_posts/{docId} {
      allow read, write: if true;
    }
    match /club_wolski_comments/{docId} {
      allow read, write: if true;
    }
    match /club_wolski_episodes/{docId} {
      allow read, write: if true;
    }
    match /club_wolski_events/{docId} {
      allow read, write: if true;
    }

    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

const DEFAULT_POSTS: ClubPost[] = [
  {
    id: 'welcome_post',
    authorName: 'Vivienne Wolski',
    authorEmail: 'vivienne@wearethesilent.com',
    authorAvatar: '/images/vivianne-wolski-hero.jpg',
    isAdmin: true,
    category: 'Anuncios',
    title: 'Bienvenida a Club Wolski, cariño. Empieza aquí.',
    body: 'Este es nuestro salón privado. Cada 15 días publicaremos en el Aula un episodio largo a profundidad sobre un tema específico de patrimonio, criterio y libertad financiera. Preséntate en los comentarios y cuéntanos qué tema te gustaría que trabajemos primero.',
    pinned: true,
    likes: 12,
    likedBy: [],
    createdAtIso: '2026-12-01T15:00:00.000Z',
  },
];

const DEFAULT_EPISODES: ClubEpisode[] = [
  {
    id: 'ep_intro_01',
    number: '01',
    title: 'Mentalidad de Patrimonio · Edición Extendida',
    topic: 'Episodio Quincenal · Bienvenida',
    duration: '18 min',
    audioUrl:
      'https://red-ibex-277532.hostingersite.com/wp-content/uploads/2026/11/Vivienne-Ep01-Mentalidad.mp3',
    summary:
      'Cómo construir criterio financiero silencioso, proteger tu tiempo y tomar decisiones patrimoniales sin ruido ni presiones externas.',
    releaseDate: '2026-12-01',
    publishedAtIso: '2026-12-01T15:00:00.000Z',
  },
];

function getLocalTodayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReleaseDateEs(ymd: string): string {
  if (!ymd) return 'Hoy';
  try {
    const [y, m, d] = ymd.split('-').map(Number);
    if (!y || !m || !d) return ymd;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return ymd;
  }
}

const DEFAULT_EVENTS: ClubEvent[] = [
  {
    id: 'ev_01',
    title: 'Estreno · Episodio Quincenal #01 en el Aula',
    dateText: '15 de diciembre, 2026',
    timeText: '9:00 AM (Hora Centro)',
    category: 'Episodio Largo Quincenal',
    description:
      'Publicación del primer episodio largo a profundidad del mes y apertura del hilo de debate en el Feed.',
    linkUrl: '',
    createdAtIso: '2026-12-01T15:00:00.000Z',
  },
  {
    id: 'ev_02',
    title: 'Estreno · Episodio Quincenal #02 en el Aula',
    dateText: '30 de diciembre, 2026',
    timeText: '9:00 AM (Hora Centro)',
    category: 'Episodio Largo Quincenal',
    description:
      'Cierre de mes: revisión de metas, sistema 25-15-50-10 y preguntas abiertas para Vivienne.',
    linkUrl: '',
    createdAtIso: '2026-12-01T16:00:00.000Z',
  },
];

interface ClubSession {
  email: string;
  name: string;
  isAdmin: boolean;
  avatarUrl?: string;
}

function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export default function ClubWolskiPage() {
  const [session, setSession] = useState<ClubSession | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  // Main Skool-style Tabs
  const [activeTab, setActiveTab] = useState<'feed' | 'aula' | 'calendario' | 'vivienne' | 'admin'>('feed');

  // Chat con Vivienne IA states
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    {
      role: 'model',
      text: 'Hola, cariño. Bienvenida a nuestro salón privado. Cuéntame en qué parte del programa estás o compárteme tus números (ingreso, deudas o meta) y lo ordenamos juntas paso a paso.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [dailyChatCount, setDailyChatCount] = useState(0);
  const DAILY_CHAT_LIMIT = 20;

  // Data states
  const [posts, setPosts] = useState<ClubPost[]>([]);
  const [comments, setComments] = useState<ClubComment[]>([]);
  const [episodes, setEpisodes] = useState<ClubEpisode[]>([]);
  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Feed states
  const [selectedCategory, setSelectedCategory] = useState<'Todo' | PostCategory>('Todo');
  const [newPostCategory, setNewPostCategory] = useState<PostCategory>('Preguntas');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [posting, setPosting] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Aula states
  const [todayYmd] = useState<string>(() => getLocalTodayYmd());
  const [completedEpIds, setCompletedEpIds] = useState<string[]>([]);
  const [selectedEpisode, setSelectedEpisode] = useState<ClubEpisode | null>(null);
  const [showNewEpModal, setShowNewEpModal] = useState(false);
  const [epNum, setEpNum] = useState('02');
  const [epTitle, setEpTitle] = useState('');
  const [epTopic, setEpTopic] = useState('Episodio Quincenal');
  const [epDuration, setEpDuration] = useState('25 min');
  const [epUrl, setEpUrl] = useState('');
  const [epReleaseDate, setEpReleaseDate] = useState<string>(() => getLocalTodayYmd());
  const [epSummary, setEpSummary] = useState('');
  const [savingEp, setSavingEp] = useState(false);
  const [epSavedFeedback, setEpSavedFeedback] = useState('');

  // Calendario states
  const [showNewEventModal, setShowNewEventModal] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('');
  const [evTime, setEvTime] = useState('9:00 AM');
  const [evCategory, setEvCategory] = useState('Episodio Largo Quincenal');
  const [evDesc, setEvDesc] = useState('');
  const [evLink, setEvLink] = useState('');
  const [savingEv, setSavingEv] = useState(false);

  // Admin states
  const [manualEmail, setManualEmail] = useState('');
  const [manualName, setManualName] = useState('');
  const [savingMember, setSavingMember] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  // Profile modal states (photo upload + display name)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState('');
  const [profileAvatarDraft, setProfileAvatarDraft] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Check existing session
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.email) {
          setSession(parsed);
        }
      }
      const rawComp = localStorage.getItem(COMPLETED_EPS_KEY);
      if (rawComp) {
        const parsedComp = JSON.parse(rawComp);
        if (Array.isArray(parsedComp)) setCompletedEpIds(parsedComp);
      }
      const chatUsageKey = `club_wolski_chat_count_${getLocalTodayYmd()}`;
      const rawCount = Number(localStorage.getItem(chatUsageKey) || 0);
      if (!isNaN(rawCount)) setDailyChatCount(rawCount);
    } catch {
      // ignore
    } finally {
      setCheckingSession(false);
    }
  }, []);

  const loadCommunityData = async (currentSession: ClubSession) => {
    setLoadingData(true);
    try {
      const [fsPosts, fsComments, fsEpisodes, fsEvents, fsMembers] = await Promise.all([
        fetchClubPosts(),
        fetchClubComments(),
        fetchClubEpisodes(),
        fetchClubEvents(),
        fetchAllClubMembers(),
      ]);

      setPosts(fsPosts.length > 0 ? fsPosts : DEFAULT_POSTS);
      setComments(fsComments);
      const finalEps = fsEpisodes.length > 0 ? fsEpisodes : DEFAULT_EPISODES;
      setEpisodes(finalEps);
      if (!selectedEpisode && finalEps.length > 0) {
        setSelectedEpisode(finalEps[0]);
      }
      setEvents(fsEvents.length > 0 ? fsEvents : DEFAULT_EVENTS);
      setMembers(fsMembers);

      // Sincronizar la foto/nombre actual del usuario desde Firestore si existe
      const me = fsMembers.find(
        (m) => m.email.toLowerCase() === currentSession.email.toLowerCase()
      );
      if (me && (me.avatarUrl !== currentSession.avatarUrl || me.name !== currentSession.name)) {
        const synced: ClubSession = {
          ...currentSession,
          name: me.name || currentSession.name,
          avatarUrl: me.avatarUrl || currentSession.avatarUrl || '',
        };
        setSession(synced);
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(synced));
        } catch {
          // ignore
        }
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadCommunityData(session);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.email, session?.isAdmin]);

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const clean = loginEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setLoginError('Por favor ingresa un correo válido.');
      return;
    }

    setLoginLoading(true);
    try {
      const member = await getClubMemberByEmail(clean);
      if (member && member.status === 'active') {
        const nextSession: ClubSession = {
          email: member.email,
          name: member.name,
          isAdmin: false,
          avatarUrl: member.avatarUrl || '',
        };
        setSession(nextSession);
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } else if (member && member.status === 'inactive') {
        setLoginError(
          'Tu membresía en Club Wolski aparece como inactiva o vencida. Reactívala en Gumroad para volver a entrar.'
        );
      } else {
        setLoginError(
          'No encontramos una membresía activa con ese correo. Si acabas de pagar en Gumroad, espera 10 segundos y vuelve a intentar, o únete abajo.'
        );
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (ADMIN_PASSWORDS.includes(adminPassword.trim())) {
      const nextSession: ClubSession = {
        email: 'vivienne@wearethesilent.com',
        name: 'Vivienne Wolski',
        isAdmin: true,
        avatarUrl: '/images/vivianne-wolski-hero.jpg',
      };
      setSession(nextSession);
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      setAdminPassword('');
    } else {
      setLoginError('Contraseña de administradora incorrecta.');
    }
  };

  const openProfileModal = () => {
    if (!session) return;
    setProfileNameDraft(session.name);
    setProfileAvatarDraft(session.avatarUrl || '');
    setProfileError('');
    setProfileSavedMsg('');
    setShowProfileModal(true);
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Por favor selecciona una imagen (JPG, PNG o WebP).');
      return;
    }
    try {
      const compressedDataUrl = await compressAvatarImage(file);
      setProfileAvatarDraft(compressedDataUrl);
    } catch {
      setProfileError('No pudimos procesar esa imagen. Intenta con otra foto.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    const cleanName = profileNameDraft.trim() || session.name;
    setProfileSaving(true);
    setProfileError('');
    setProfileSavedMsg('');
    try {
      const ok = await updateMemberProfile({
        email: session.email,
        name: cleanName,
        avatarUrl: profileAvatarDraft,
      });
      if (!ok) {
        setProfileError('No se pudo guardar en Firebase. Intenta de nuevo.');
        return;
      }
      const nextSession: ClubSession = {
        ...session,
        name: cleanName,
        avatarUrl: profileAvatarDraft,
      };
      setSession(nextSession);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } catch {
        // ignore
      }
      setMembers((prev) => {
        const exists = prev.some((m) => m.email.toLowerCase() === session.email.toLowerCase());
        if (exists) {
          return prev.map((m) =>
            m.email.toLowerCase() === session.email.toLowerCase()
              ? { ...m, name: cleanName, avatarUrl: profileAvatarDraft }
              : m
          );
        }
        return [
          {
            id: session.email.toLowerCase(),
            email: session.email.toLowerCase(),
            name: cleanName,
            avatarUrl: profileAvatarDraft,
            status: 'active',
            source: 'profile',
            joinedAtIso: new Date().toISOString(),
            updatedAtIso: new Date().toISOString(),
          },
          ...prev,
        ];
      });
      setProfileSavedMsg('¡Perfil actualizado!');
      setTimeout(() => setShowProfileModal(false), 700);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem(SESSION_KEY);
    setActiveTab('feed');
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !newPostTitle.trim() || !newPostBody.trim()) return;
    setPosting(true);
    try {
      const created = await createClubPost({
        authorName: session.name,
        authorEmail: session.email,
        authorAvatar: session.avatarUrl || '',
        isAdmin: session.isAdmin,
        category: newPostCategory,
        title: newPostTitle.trim(),
        body: newPostBody.trim(),
        pinned: session.isAdmin && newPostCategory === 'Anuncios',
      });
      if (created) {
        setPosts((prev) => [created, ...prev.filter((p) => p.id !== 'welcome_post')]);
        setNewPostTitle('');
        setNewPostBody('');
      }
    } finally {
      setPosting(false);
    }
  };

  // Solo 1 like por usuario (si ya dio like, al volver a tocarlo se quita)
  const handleLikePost = async (post: ClubPost) => {
    if (!session) return;
    const userEmail = session.email.trim().toLowerCase();
    const currentLikedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
    const alreadyLiked = currentLikedBy.includes(userEmail);

    const nextLikedBy = alreadyLiked
      ? currentLikedBy.filter((e) => e !== userEmail)
      : [...currentLikedBy, userEmail];

    const updated: ClubPost = {
      ...post,
      likedBy: nextLikedBy,
      likes:
        post.id === 'welcome_post'
          ? alreadyLiked
            ? Math.max(0, post.likes - 1)
            : post.likes + 1
          : nextLikedBy.length,
    };

    setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)));
    if (post.id !== 'welcome_post') {
      await updatePostLikesOrPin(updated);
    }
  };

  const handleTogglePin = async (post: ClubPost) => {
    if (!session?.isAdmin || post.id === 'welcome_post') return;
    const updated = { ...post, pinned: !post.pinned };
    setPosts((prev) => {
      const next = prev.map((p) => (p.id === post.id ? updated : p));
      next.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
      });
      return next;
    });
    await updatePostLikesOrPin(updated);
  };

  const handleAddComment = async (postId: string) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!session || !text) return;
    const created = await createClubComment({
      postId,
      authorName: session.name,
      authorEmail: session.email,
      authorAvatar: session.avatarUrl || '',
      isAdmin: session.isAdmin,
      body: text,
    });
    if (created) {
      setComments((prev) => [...prev, created]);
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  const toggleEpisodeCompleted = (epId: string) => {
    setCompletedEpIds((prev) => {
      const next = prev.includes(epId) ? prev.filter((id) => id !== epId) : [...prev, epId];
      try {
        localStorage.setItem(COMPLETED_EPS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isEpisodeReleased = (ep: ClubEpisode): boolean => {
    if (!ep.releaseDate) return true;
    return ep.releaseDate <= todayYmd;
  };

  const handlePublishEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!epTitle.trim() || !epUrl.trim()) return;
    setSavingEp(true);
    setEpSavedFeedback('');
    const targetDate = epReleaseDate || todayYmd;
    try {
      const created = await createClubEpisode({
        number: epNum.trim() || '01',
        title: epTitle.trim(),
        topic: epTopic.trim() || 'Episodio Quincenal',
        duration: epDuration.trim() || '25 min',
        audioUrl: epUrl.trim(),
        summary: epSummary.trim(),
        releaseDate: targetDate,
      });
      if (created) {
        setEpisodes((prev) => {
          const next = [created, ...prev.filter((x) => x.id !== 'ep_intro_01')];
          next.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));
          return next;
        });
        setSelectedEpisode(created);
        setShowNewEpModal(false);
        setEpTitle('');
        setEpUrl('');
        setEpSummary('');
        setEpSavedFeedback(
          targetDate > todayYmd
            ? `Audio programado para el ${formatReleaseDateEs(targetDate)}.`
            : '¡Audio publicado en el Aula!'
        );
        setTimeout(() => setEpSavedFeedback(''), 3500);
      }
    } finally {
      setSavingEp(false);
    }
  };

  const handleReleaseEpisodeNow = async (ep: ClubEpisode) => {
    const ok = await updateClubEpisodeReleaseDate(ep, todayYmd);
    if (ok) {
      setEpisodes((prev) =>
        prev.map((x) => (x.id === ep.id ? { ...x, releaseDate: todayYmd } : x))
      );
    }
  };

  const handleDeleteEpisode = async (epId: string) => {
    if (epId === 'ep_intro_01') return;
    const ok = await deleteClubEpisode(epId);
    if (ok) {
      setEpisodes((prev) => {
        const next = prev.filter((x) => x.id !== epId);
        if (selectedEpisode?.id === epId) {
          setSelectedEpisode(next[0] || null);
        }
        return next;
      });
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate.trim()) return;
    setSavingEv(true);
    try {
      const created = await createClubEvent({
        title: evTitle.trim(),
        dateText: evDate.trim(),
        timeText: evTime.trim(),
        category: evCategory.trim(),
        description: evDesc.trim(),
        linkUrl: evLink.trim(),
      });
      if (created) {
        setEvents((prev) => [...prev.filter((x) => !x.id.startsWith('ev_0')), created]);
        setShowNewEventModal(false);
        setEvTitle('');
        setEvDate('');
        setEvDesc('');
        setEvLink('');
      }
    } finally {
      setSavingEv(false);
    }
  };

  const handleAddManualMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEmail.trim()) return;
    setSavingMember(true);
    try {
      const ok = await upsertClubMember({
        email: manualEmail.trim(),
        name: manualName.trim() || manualEmail.split('@')[0],
        status: 'active',
        source: 'manual',
      });
      if (ok) {
        const updated = await fetchAllClubMembers();
        setMembers(updated);
        setManualEmail('');
        setManualName('');
      }
    } finally {
      setSavingMember(false);
    }
  };

  const handleSendChatToVivienne = async (customText?: string) => {
    if (!session || chatSending) return;
    const text = (customText ?? chatInput).trim();
    if (!text) return;
    setChatError('');

    if (!session.isAdmin && dailyChatCount >= DAILY_CHAT_LIMIT) {
      setChatError(
        `Alcanzaste tu límite de ${DAILY_CHAT_LIMIT} consultas diarias con Vivienne. Mañana volvemos a conversar, cariño.`
      );
      return;
    }

    const nextHistory: Array<{ role: 'user' | 'model'; text: string }> = [
      ...chatMessages,
      { role: 'user', text },
    ];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatSending(true);

    try {
      const res = await fetch('/api/club-wolski/vivienne-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: session.email,
          name: session.name,
          messages: nextHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setChatError(data?.error || 'No se pudo conectar con Vivienne. Intenta de nuevo.');
        return;
      }

      setChatMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
      const nextCount = dailyChatCount + 1;
      setDailyChatCount(nextCount);
      try {
        localStorage.setItem(`club_wolski_chat_count_${todayYmd}`, String(nextCount));
      } catch {
        // ignore
      }
    } catch {
      setChatError('Hubo un detalle de conexión. Intenta nuevamente en unos segundos.');
    } finally {
      setChatSending(false);
    }
  };

  const handleToggleMemberStatus = async (m: ClubMember) => {
    const nextStatus = m.status === 'active' ? 'inactive' : 'active';
    const ok = await upsertClubMember({
      email: m.email,
      name: m.name,
      status: nextStatus,
      source: m.source,
    });
    if (ok) {
      setMembers((prev) =>
        prev.map((x) => (x.email === m.email ? { ...x, status: nextStatus } : x))
      );
    }
  };

  const avatarsByEmail = useMemo(() => {
    const map: Record<string, string> = {};
    members.forEach((m) => {
      if (m.email && m.avatarUrl) {
        map[m.email.toLowerCase()] = m.avatarUrl;
      }
    });
    if (session?.email && session?.avatarUrl) {
      map[session.email.toLowerCase()] = session.avatarUrl;
    }
    return map;
  }, [members, session?.email, session?.avatarUrl]);

  const resolveAvatar = (email?: string, fallback?: string, isAdmin?: boolean): string => {
    const clean = (email || '').trim().toLowerCase();
    if (clean && avatarsByEmail[clean]) return avatarsByEmail[clean];
    if (fallback) return fallback;
    if (isAdmin) return '/images/vivianne-wolski-hero.jpg';
    return '';
  };

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'Todo') return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const progressPercent = useMemo(() => {
    if (!episodes.length) return 0;
    const done = episodes.filter((e) => completedEpIds.includes(e.id)).length;
    return Math.round((done / episodes.length) * 100);
  }, [episodes, completedEpIds]);

  const formatDate = (iso: string) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    } catch {
      return '';
    }
  };

  if (checkingSession) {
    return <div className="min-h-screen bg-[#F7F1E6]" />;
  }

  // ==================== PANTALLA DE ACCESO / LANDING CLUB WOLSKI ====================
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col justify-between font-body selection:bg-[#6B1F2A] selection:text-[#F7F1E6]">
        <header className="w-full px-6 md:px-12 py-5 border-b border-[#D8CBB8]/80 flex items-center justify-between bg-[#F7F1E6]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#5C4A3E] hover:text-[#6B1F2A] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Vivienne Wolski</span>
          </Link>
          <span className="font-headline text-lg text-[#2B1D14]">Club Wolski</span>
          <a
            href={GUMROAD_CLUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold hover:underline"
          >
            Unirme →
          </a>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: What is Club Wolski */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6B1F2A]/10 border border-[#6B1F2A]/25 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.24em]">
              <Sparkles className="w-3 h-3" />
              <span>Comunidad Privada · Membresía Mensual</span>
            </div>

            <h1 className="font-headline text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.06] text-[#2B1D14]">
              Club Wolski:{' '}
              <span className="italic font-normal text-[#6B1F2A]">
                el salón privado de Vivienne.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed max-w-xl">
              Un espacio tranquilo, elegante y sin ruido para profundizar juntas cada 15 días en un tema específico de dinero, criterio y libertad financiera.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-1.5">
                <MessageSquare className="w-4 h-4 text-[#6B1F2A]" />
                <h3 className="font-headline text-lg text-[#2B1D14]">Feed Privado</h3>
                <p className="text-xs text-[#5C4A3E]">
                  Debates, preguntas, logros y anuncios directos de Vivienne.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-1.5">
                <Headphones className="w-4 h-4 text-[#6B1F2A]" />
                <h3 className="font-headline text-lg text-[#2B1D14]">Aula Quincenal</h3>
                <p className="text-xs text-[#5C4A3E]">
                  Un episodio largo a profundidad cada 15 días sobre un tema puntual.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-1.5">
                <Calendar className="w-4 h-4 text-[#6B1F2A]" />
                <h3 className="font-headline text-lg text-[#2B1D14]">Estrenos Programados</h3>
                <p className="text-xs text-[#5C4A3E]">
                  Calendario de próximos episodios largos que se desbloquean cada 15 días.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={GUMROAD_CLUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition shadow-lg"
              >
                <span>Unirme a Club Wolski en Gumroad</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right: Member Sign-in Card */}
          <div className="lg:col-span-5">
            <div className="p-7 sm:p-8 rounded-3xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-[0_24px_60px_rgba(43,29,20,0.09)] space-y-6">
              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#B08D57] shrink-0">
                  <Image
                    src="/images/vivianne-wolski-hero.jpg"
                    alt="Vivienne Wolski"
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A]">
                    Acceso Exclusivo
                  </span>
                  <h2 className="font-headline text-2xl text-[#2B1D14]">
                    {showAdminLogin ? 'Acceso Administradora' : 'Ya soy miembro'}
                  </h2>
                </div>
              </div>

              {!showAdminLogin ? (
                <form onSubmit={handleMemberLogin} className="space-y-4">
                  <p className="text-xs text-[#5C4A3E] leading-relaxed">
                    Ingresa el correo electrónico con el que pagaste tu suscripción mensual en Gumroad para entrar de inmediato.
                  </p>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5">
                      Tu Correo de Gumroad
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="tucorreo@ejemplo.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] focus:outline-none"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs text-[#6B1F2A] bg-[#6B1F2A]/10 px-3.5 py-2.5 rounded-xl leading-relaxed">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#2B1D14] hover:bg-[#6B1F2A] disabled:opacity-60 text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                  >
                    {loginLoading ? 'Verificando membresía...' : 'Entrar a Club Wolski'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5">
                      Contraseña de Administradora
                    </label>
                    <input
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Contraseña privada..."
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] focus:outline-none"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs text-[#6B1F2A] bg-[#6B1F2A]/10 px-3.5 py-2.5 rounded-xl">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                  >
                    Entrar como Vivienne (Admin)
                  </button>
                </form>
              )}

              <div className="pt-3 border-t border-[#D8CBB8] flex items-center justify-between text-[11px]">
                <a
                  href={GUMROAD_CLUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6B1F2A] hover:underline font-medium"
                >
                  ¿Aún no eres miembro? Únete aquí
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminLogin((p) => !p);
                    setLoginError('');
                  }}
                  className="text-[#8A7665] hover:text-[#2B1D14] font-mono uppercase tracking-wider text-[10px] cursor-pointer"
                >
                  {showAdminLogin ? 'Acceso Miembro' : 'Admin'}
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="w-full px-6 py-5 border-t border-[#D8CBB8]/70 text-center text-[10px] font-mono uppercase tracking-[0.22em] text-[#8A7665]">
          © {new Date().getFullYear()} Club Wolski · Vivienne Wolski
        </footer>
      </div>
    );
  }

  // ==================== COMUNIDAD ACTIVA TIPO SKOOL ====================
  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col font-body selection:bg-[#6B1F2A] selection:text-[#F7F1E6]">
      {/* Skool-Style Clean Top Bar */}
      <header className="w-full bg-[#FAF5EC] border-b border-[#D8CBB8] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-[#B08D57] shrink-0">
                <Image
                  src="/images/vivianne-wolski-hero.jpg"
                  alt="Club Wolski"
                  fill
                  sizes="36px"
                  className="object-cover object-top"
                />
              </div>
              <div>
                <h1 className="font-headline text-lg sm:text-xl leading-none text-[#2B1D14]">
                  Club Wolski
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#8A7665]">
                  Comunidad Privada
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={openProfileModal}
                title="Editar foto de perfil y nombre"
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F7F1E6] border border-[#D8CBB8] hover:border-[#6B1F2A] text-xs transition cursor-pointer"
              >
                {session.avatarUrl ? (
                  <img
                    src={session.avatarUrl}
                    alt={session.name}
                    className="w-7 h-7 rounded-full object-cover border border-[#B08D57]"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#6B1F2A]/15 text-[#6B1F2A] font-headline font-bold flex items-center justify-center text-xs">
                    {session.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="font-medium text-[#2B1D14] hidden sm:inline">
                  {session.name}
                </span>
                <Camera className="w-3.5 h-3.5 text-[#8A7665]" />
                {session.isAdmin && (
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#6B1F2A] text-[#F7F1E6] hidden md:inline">
                    Admin
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="p-2 rounded-xl border border-[#D8CBB8] hover:border-[#6B1F2A] text-[#5C4A3E] hover:text-[#6B1F2A] transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 Simple Tabs (Skool Navigation) */}
          <nav className="flex items-center gap-6 -mb-px overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                activeTab === 'feed'
                  ? 'border-[#6B1F2A] text-[#6B1F2A]'
                  : 'border-transparent text-[#5C4A3E] hover:text-[#2B1D14]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Comunidad</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('aula')}
              className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                activeTab === 'aula'
                  ? 'border-[#6B1F2A] text-[#6B1F2A]'
                  : 'border-transparent text-[#5C4A3E] hover:text-[#2B1D14]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Aula ({episodes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('calendario')}
              className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                activeTab === 'calendario'
                  ? 'border-[#6B1F2A] text-[#6B1F2A]'
                  : 'border-transparent text-[#5C4A3E] hover:text-[#2B1D14]'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Estrenos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vivienne')}
              className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                activeTab === 'vivienne'
                  ? 'border-[#6B1F2A] text-[#6B1F2A]'
                  : 'border-transparent text-[#5C4A3E] hover:text-[#2B1D14]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Hablar con Vivienne</span>
            </button>

            {session.isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                  activeTab === 'admin'
                    ? 'border-[#6B1F2A] text-[#6B1F2A]'
                    : 'border-transparent text-[#5C4A3E] hover:text-[#2B1D14]'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Admin · Audios y Miembros</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* ==================== TAB 1: COMUNIDAD (FEED TIPO SKOOL) ==================== */}
        {activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              {/* Post Composer */}
              <form
                onSubmit={handleCreatePost}
                className="p-5 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#5C4A3E]">
                    Escribe algo para la comunidad...
                  </span>
                  <select
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value as PostCategory)}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F1E6] border border-[#D8CBB8] text-xs text-[#2B1D14] focus:outline-none"
                  >
                    {session.isAdmin && <option value="Anuncios">Anuncios</option>}
                    <option value="Debate del Episodio">Debate del Episodio</option>
                    <option value="Preguntas">Preguntas</option>
                    <option value="Logros">Logros</option>
                  </select>
                </div>

                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="Título de tu publicación..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm font-medium text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none"
                />

                <textarea
                  rows={3}
                  required
                  value={newPostBody}
                  onChange={(e) => setNewPostBody(e.target.value)}
                  placeholder="Comparte tu pregunta, reflexión o logro con el club..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none resize-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={posting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{posting ? 'Publicando...' : 'Publicar'}</span>
                  </button>
                </div>
              </form>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(['Todo', 'Anuncios', 'Debate del Episodio', 'Preguntas', 'Logros'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#2B1D14] text-[#F7F1E6]'
                          : 'bg-[#FAF5EC] border border-[#D8CBB8] text-[#5C4A3E] hover:border-[#6B1F2A]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              {/* Posts Feed */}
              <div className="space-y-4">
                {loadingData && posts.length === 0 ? (
                  <p className="text-xs text-center text-[#8A7665] py-8">Cargando publicaciones...</p>
                ) : (
                  filteredPosts.map((post) => {
                    const postComments = comments.filter((c) => c.postId === post.id);
                    const isExpanded = expandedPostId === post.id;
                    const postAvatar = resolveAvatar(
                      post.authorEmail,
                      post.authorAvatar,
                      post.isAdmin
                    );
                    const hasLiked =
                      Array.isArray(post.likedBy) &&
                      post.likedBy.includes(session.email.trim().toLowerCase());
                    return (
                      <article
                        key={post.id}
                        className={`p-5 sm:p-6 rounded-2xl bg-[#FAF5EC] border transition space-y-3 ${
                          post.pinned ? 'border-[#B08D57] shadow-sm' : 'border-[#D8CBB8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {postAvatar ? (
                              <img
                                src={postAvatar}
                                alt={post.authorName}
                                className="w-9 h-9 rounded-full object-cover border border-[#B08D57] shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-[#6B1F2A]/15 text-[#6B1F2A] font-headline font-bold flex items-center justify-center text-sm shrink-0">
                                {post.authorName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#2B1D14]">
                                  {post.authorName}
                                </span>
                                {post.isAdmin && (
                                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#6B1F2A] text-[#F7F1E6]">
                                    Vivienne
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-[#8A7665]">
                                {formatDate(post.createdAtIso)} · {post.category}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {post.pinned && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#6B1F2A]">
                                <Pin className="w-3 h-3" />
                                <span>Fijado</span>
                              </span>
                            )}
                            {session.isAdmin && post.id !== 'welcome_post' && (
                              <button
                                type="button"
                                onClick={() => handleTogglePin(post)}
                                title={post.pinned ? 'Desfijar' : 'Fijar arriba'}
                                className="p-1.5 rounded-lg hover:bg-[#EFE6D5] text-[#8A7665] hover:text-[#6B1F2A] cursor-pointer"
                              >
                                <Pin className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="font-headline text-xl text-[#2B1D14]">{post.title}</h3>
                          <p className="text-sm text-[#5C4A3E] leading-relaxed whitespace-pre-line">
                            {post.body}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#D8CBB8]/60 flex items-center gap-5 text-xs text-[#5C4A3E]">
                          <button
                            type="button"
                            onClick={() => handleLikePost(post)}
                            title={hasLiked ? 'Quitar me gusta' : 'Dar me gusta'}
                            className={`inline-flex items-center gap-1.5 transition cursor-pointer ${
                              hasLiked
                                ? 'text-[#6B1F2A] font-semibold'
                                : 'hover:text-[#6B1F2A]'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${hasLiked ? 'fill-[#6B1F2A] text-[#6B1F2A]' : ''}`}
                            />
                            <span>{post.likes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                            className="inline-flex items-center gap-1.5 hover:text-[#6B1F2A] transition cursor-pointer"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>
                              {postComments.length}{' '}
                              {postComments.length === 1 ? 'comentario' : 'comentarios'}
                            </span>
                          </button>
                        </div>

                        {/* Comments Area */}
                        {isExpanded && (
                          <div className="pt-3 border-t border-[#D8CBB8]/60 space-y-3">
                            {postComments.map((c) => {
                              const commentAvatar = resolveAvatar(
                                c.authorEmail,
                                c.authorAvatar,
                                c.isAdmin
                              );
                              return (
                                <div
                                  key={c.id}
                                  className="p-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8]/70 space-y-1.5"
                                >
                                  <div className="flex items-center gap-2">
                                    {commentAvatar ? (
                                      <img
                                        src={commentAvatar}
                                        alt={c.authorName}
                                        className="w-6 h-6 rounded-full object-cover border border-[#B08D57] shrink-0"
                                      />
                                    ) : (
                                      <span className="w-6 h-6 rounded-full bg-[#6B1F2A]/15 text-[#6B1F2A] font-headline font-bold flex items-center justify-center text-[11px] shrink-0">
                                        {c.authorName.charAt(0).toUpperCase()}
                                      </span>
                                    )}
                                    <span className="text-xs font-semibold text-[#2B1D14]">
                                      {c.authorName}
                                    </span>
                                    {c.isAdmin && (
                                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#6B1F2A] text-[#F7F1E6]">
                                        Vivienne
                                      </span>
                                    )}
                                    <span className="text-[10px] text-[#8A7665]">
                                      {formatDate(c.createdAtIso)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-[#5C4A3E] pl-8">
                                    {c.body}
                                  </p>
                                </div>
                              );
                            })}

                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={commentDrafts[post.id] || ''}
                                onChange={(e) =>
                                  setCommentDrafts((prev) => ({
                                    ...prev,
                                    [post.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddComment(post.id);
                                  }
                                }}
                                placeholder="Escribe un comentario..."
                                className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-xs text-[#2B1D14] focus:outline-none focus:border-[#6B1F2A]"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddComment(post.id)}
                                className="px-3.5 py-2 rounded-xl bg-[#2B1D14] hover:bg-[#6B1F2A] text-[#F7F1E6] text-xs cursor-pointer"
                              >
                                Enviar
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Sidebar (Skool Community Info Card) */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] overflow-hidden shadow-xs">
                <div className="relative h-32 w-full bg-[#2B1D14]">
                  <Image
                    src="/images/vivianne-wolski-hero.jpg"
                    alt="Club Wolski"
                    fill
                    sizes="320px"
                    className="object-cover object-top opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2B1D14] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 text-[#F7F1E6]">
                    <h2 className="font-headline text-xl">Club Wolski</h2>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-[#E6D5B8]">
                      Episodios largos cada 15 días
                    </p>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <p className="text-xs text-[#5C4A3E] leading-relaxed">
                    Tu salón privado con Vivienne Wolski: un episodio largo a profundidad cada 15 días, conversaciones sin ruido y estrenos programados.
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#D8CBB8] text-center">
                    <div>
                      <span className="block font-headline text-xl text-[#2B1D14]">
                        {episodes.length}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#8A7665]">
                        Episodios
                      </span>
                    </div>
                    <div>
                      <span className="block font-headline text-xl text-[#6B1F2A]">
                        {progressPercent}%
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#8A7665]">
                        Tu progreso
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('aula')}
                    className="w-full py-2.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider transition cursor-pointer"
                  >
                    Ir al Aula →
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* ==================== TAB 2: AULA (EPISODIOS LARGOS CADA 15 DÍAS) ==================== */}
        {activeTab === 'aula' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                  Aula · Episodios Largos Quincenales
                </h2>
                <p className="text-xs sm:text-sm text-[#5C4A3E]">
                  Cada 15 días desbloqueamos un nuevo episodio extendido sobre un tema específico.
                </p>
              </div>
              {session.isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowNewEpModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Episodio</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Episode List */}
              <div className="lg:col-span-5 space-y-2.5">
                {episodes.map((ep) => {
                  const released = isEpisodeReleased(ep);
                  const isDone = completedEpIds.includes(ep.id);
                  const isCurrent = selectedEpisode?.id === ep.id;
                  return (
                    <div
                      key={ep.id}
                      onClick={() => setSelectedEpisode(ep)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex items-start gap-3.5 ${
                        isCurrent
                          ? 'bg-[#2B1D14] text-[#F7F1E6] border-[#B08D57]'
                          : 'bg-[#FAF5EC] text-[#2B1D14] border-[#D8CBB8] hover:border-[#6B1F2A]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                          isCurrent
                            ? 'bg-[#6B1F2A] text-[#F7F1E6]'
                            : released
                              ? 'bg-[#F7F1E6] text-[#6B1F2A] border border-[#D8CBB8]'
                              : 'bg-[#F7F1E6] text-[#8A7665] border border-[#D8CBB8]'
                        }`}
                      >
                        {released ? ep.number : <Lock className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-[10px] font-mono uppercase tracking-wider ${
                            isCurrent ? 'text-[#E6D5B8]' : 'text-[#8A7665]'
                          }`}
                        >
                          {released
                            ? `${ep.topic} · ${ep.duration}`
                            : `Programado · ${formatReleaseDateEs(ep.releaseDate)}`}
                        </p>
                        <h3 className="font-headline text-base leading-snug mt-0.5">{ep.title}</h3>
                      </div>
                      {released && isDone && (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-1 ${
                            isCurrent ? 'text-[#B08D57]' : 'text-emerald-700'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Active Episode Player */}
              <div className="lg:col-span-7">
                {selectedEpisode && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#6B1F2A]/10 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.2em]">
                        Episodio {selectedEpisode.number} · {selectedEpisode.topic}
                      </span>
                      <span className="text-xs font-mono text-[#8A7665]">
                        Duración: {selectedEpisode.duration}
                      </span>
                    </div>

                    <h3 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                      {selectedEpisode.title}
                    </h3>

                    {isEpisodeReleased(selectedEpisode) || session.isAdmin ? (
                      <>
                        {!isEpisodeReleased(selectedEpisode) && session.isAdmin && (
                          <div className="px-4 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-medium flex items-center justify-between gap-2">
                            <span>
                              Programado para el {formatReleaseDateEs(selectedEpisode.releaseDate)} (solo visible para ti como Admin).
                            </span>
                            <button
                              type="button"
                              onClick={() => handleReleaseEpisodeNow(selectedEpisode)}
                              className="underline font-mono uppercase text-[10px] cursor-pointer shrink-0"
                            >
                              Publicar hoy
                            </button>
                          </div>
                        )}
                        <div className="p-4 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] space-y-2">
                          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#E6D5B8]">
                            <Play className="w-3 h-3 fill-current" />
                            <span>Reproductor Oficial · Club Wolski</span>
                          </div>
                          <audio
                            key={selectedEpisode.audioUrl}
                            controls
                            src={selectedEpisode.audioUrl}
                            className="w-full"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="p-6 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] space-y-2 text-center">
                        <Lock className="w-6 h-6 text-[#B08D57] mx-auto" />
                        <p className="font-headline text-xl">Próximo Estreno Quincenal</p>
                        <p className="text-xs text-[#E6D5B8]">
                          Este episodio se desbloqueará automáticamente el{' '}
                          <strong>{formatReleaseDateEs(selectedEpisode.releaseDate)}</strong>.
                        </p>
                      </div>
                    )}

                    <p className="text-sm text-[#5C4A3E] leading-relaxed whitespace-pre-line">
                      {selectedEpisode.summary}
                    </p>

                    <div className="pt-3 border-t border-[#D8CBB8] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleEpisodeCompleted(selectedEpisode.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                          completedEpIds.includes(selectedEpisode.id)
                            ? 'bg-emerald-800 text-white'
                            : 'border border-[#D8CBB8] hover:border-[#6B1F2A] text-[#2B1D14]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {completedEpIds.includes(selectedEpisode.id)
                            ? 'Escuchado'
                            : 'Marcar como escuchado'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('Debate del Episodio');
                          setNewPostCategory('Debate del Episodio');
                          setActiveTab('feed');
                        }}
                        className="text-xs font-mono uppercase tracking-wider text-[#6B1F2A] hover:underline cursor-pointer"
                      >
                        Comentar este episodio en el Feed →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: ESTRENOS PROGRAMADOS (SIN ENCUENTROS) ==================== */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                  Estrenos · Episodios Quincenales
                </h2>
                <p className="text-xs sm:text-sm text-[#5C4A3E]">
                  Calendario de próximos audios largos programados para desbloquearse en el Aula cada 15 días.
                </p>
              </div>
              {session.isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Programar Audio</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {episodes.map((ep) => {
                const released = isEpisodeReleased(ep);
                return (
                  <div
                    key={ep.id}
                    onClick={() => {
                      setSelectedEpisode(ep);
                      setActiveTab('aula');
                    }}
                    className="p-6 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] hover:border-[#6B1F2A] transition space-y-3 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                          released
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#6B1F2A]/10 text-[#6B1F2A]'
                        }`}
                      >
                        {released ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Disponible ahora</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            <span>Programado</span>
                          </>
                        )}
                      </span>
                      <span className="text-xs font-mono text-[#8A7665]">{ep.duration}</span>
                    </div>
                    <h3 className="font-headline text-xl text-[#2B1D14]">
                      Ep. {ep.number} · {ep.title}
                    </h3>
                    <p className="text-xs font-mono font-semibold text-[#6B1F2A]">
                      📅 Estreno: {formatReleaseDateEs(ep.releaseDate)}
                    </p>
                    <p className="text-sm text-[#5C4A3E] leading-relaxed line-clamp-3">
                      {ep.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB: HABLAR CON VIVIENNE (IA) ==================== */}
        {activeTab === 'vivienne' && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="p-5 sm:p-6 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#B08D57] shrink-0">
                  <Image
                    src="/images/vivianne-wolski-hero.jpg"
                    alt="Vivienne Wolski IA"
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E6D5B8]">
                    <Sparkles className="w-3 h-3 text-[#B08D57]" />
                    <span>Mentora IA · Metodología Oficial</span>
                  </span>
                  <h2 className="font-headline text-2xl text-[#F7F1E6]">
                    Conversa con Vivienne
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!session.isAdmin && (
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6D5B8]">
                    {Math.max(0, DAILY_CHAT_LIMIT - dailyChatCount)} consultas hoy
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setChatMessages([
                      {
                        role: 'model',
                        text: 'Hola, cariño. Empecemos una nueva conversación. ¿Qué duda tienes sobre tus números, los audios o el Cuaderno de Trabajo?',
                      },
                    ]);
                    setChatError('');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#F7F1E6]/25 hover:border-[#B08D57] text-[10px] font-mono uppercase tracking-wider text-[#E6D5B8] cursor-pointer"
                >
                  Nuevo chat
                </button>
              </div>
            </div>

            {/* Quick Starter Pills */}
            <div className="flex flex-wrap gap-2">
              {[
                'Ayúdame a repartir mi ingreso con el 25-15-50-10',
                'Tengo deuda en tarjeta, ¿cómo aplico el método avalancha?',
                '¿Cómo calculo mi número de libertad (regla del 25)?',
                '¿Cómo hago mi auditoría de fugas?',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={chatSending}
                  onClick={() => handleSendChatToVivienne(prompt)}
                  className="px-3.5 py-1.5 rounded-full bg-[#FAF5EC] border border-[#D8CBB8] hover:border-[#6B1F2A] text-xs text-[#2B1D14] transition cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Messages Window */}
            <div className="rounded-3xl bg-[#FAF5EC] border border-[#D8CBB8] shadow-sm overflow-hidden flex flex-col">
              <div className="p-5 sm:p-6 space-y-4 max-h-[480px] overflow-y-auto">
                {chatMessages.map((msg, idx) => {
                  const isVivienne = msg.role === 'model';
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 ${
                        isVivienne ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      {isVivienne && (
                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#B08D57] shrink-0 mt-0.5">
                          <Image
                            src="/images/vivianne-wolski-hero.jpg"
                            alt="Vivienne"
                            fill
                            sizes="32px"
                            className="object-cover object-top"
                          />
                        </div>
                      )}

                      <div
                        className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                          isVivienne
                            ? 'bg-[#F7F1E6] border border-[#D8CBB8] text-[#2B1D14] rounded-tl-sm'
                            : 'bg-[#6B1F2A] text-[#F7F1E6] rounded-tr-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}

                {chatSending && (
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#B08D57] shrink-0">
                      <Image
                        src="/images/vivianne-wolski-hero.jpg"
                        alt="Vivienne"
                        fill
                        sizes="32px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-xs font-mono text-[#8A7665]">
                      Vivienne está escribiendo...
                    </div>
                  </div>
                )}
              </div>

              {chatError && (
                <div className="px-5 py-2.5 bg-[#6B1F2A]/10 text-[#6B1F2A] text-xs text-center">
                  {chatError}
                </div>
              )}

              {/* Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatToVivienne();
                }}
                className="p-4 border-t border-[#D8CBB8] bg-[#F7F1E6]/70 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Pregúntale a Vivienne sobre tu presupuesto, deudas o episodios..."
                  className="flex-1 px-4 py-3 rounded-xl bg-[#FAF5EC] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatSending || !chatInput.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] disabled:opacity-50 text-[#F7F1E6] text-xs font-mono uppercase tracking-wider transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            </div>

            <p className="text-[11px] text-[#8A7665] text-center">
              Asistente educativo basado en la metodología de los 10 Audios y el Cuaderno de Trabajo de Vivienne Wolski. No sustituye asesoría financiera, fiscal o legal personalizada.
            </p>
          </div>
        )}

        {/* ==================== TAB 4: ADMIN · AUDIOS Y MIEMBROS ==================== */}
        {activeTab === 'admin' && session.isAdmin && (
          <div className="space-y-8">
            {/* ADMIN AUDIO CREATOR & SCHEDULER */}
            <form
              onSubmit={handlePublishEpisode}
              className="p-6 sm:p-7 rounded-2xl bg-[#FAF5EC] border-2 border-[#B08D57] shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A] font-semibold">
                    Gestor de Audios · Publicar o Programar
                  </span>
                  <h3 className="font-headline text-2xl text-[#2B1D14]">
                    Agregar o Programar Nuevo Episodio Largo
                  </h3>
                </div>
                <span className="text-xs text-[#8A7665]">
                  Si eliges una fecha futura, se desbloqueará solo ese día
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[#5C4A3E] mb-1">
                    Episodio Nº
                  </label>
                  <input
                    type="text"
                    value={epNum}
                    onChange={(e) => setEpNum(e.target.value)}
                    placeholder="02"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[#5C4A3E] mb-1">
                    Fecha de Estreno (Hoy = publicar ya)
                  </label>
                  <input
                    type="date"
                    required
                    value={epReleaseDate}
                    onChange={(e) => setEpReleaseDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[#5C4A3E] mb-1">
                    Duración
                  </label>
                  <input
                    type="text"
                    value={epDuration}
                    onChange={(e) => setEpDuration(e.target.value)}
                    placeholder="25 min"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={epTitle}
                  onChange={(e) => setEpTitle(e.target.value)}
                  placeholder="Título del episodio largo..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
                />
                <input
                  type="text"
                  value={epTopic}
                  onChange={(e) => setEpTopic(e.target.value)}
                  placeholder="Tema específico (ej. Patrimonio y Deuda)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
                />
              </div>

              <input
                type="url"
                required
                value={epUrl}
                onChange={(e) => setEpUrl(e.target.value)}
                placeholder="URL directa del audio .mp3 (ej. https://.../Vivienne-Ep02.mp3)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
              />

              <textarea
                rows={3}
                value={epSummary}
                onChange={(e) => setEpSummary(e.target.value)}
                placeholder="Resumen o notas de este episodio..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm resize-none"
              />

              {epSavedFeedback && (
                <p className="text-xs text-emerald-800 bg-emerald-100 px-3.5 py-2.5 rounded-xl font-medium">
                  {epSavedFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={savingEp}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-[0.2em] transition cursor-pointer"
              >
                {savingEp
                  ? 'Guardando...'
                  : epReleaseDate > todayYmd
                    ? `Programar para el ${formatReleaseDateEs(epReleaseDate)}`
                    : 'Publicar Audio Ahora'}
              </button>
            </form>

            {/* LIVE AUDIO LIBRARY & SCHEDULE TABLE */}
            <div className="rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#D8CBB8] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#6B1F2A]" />
                  <h3 className="font-headline text-xl text-[#2B1D14]">
                    Audios Publicados y Programados ({episodes.length})
                  </h3>
                </div>
              </div>

              <div className="divide-y divide-[#D8CBB8]/60">
                {episodes.map((ep) => {
                  const released = isEpisodeReleased(ep);
                  return (
                    <div
                      key={ep.id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#6B1F2A]">
                            Ep. {ep.number}
                          </span>
                          <span className="font-medium text-sm text-[#2B1D14]">{ep.title}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                              released
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {released
                              ? 'Publicado'
                              : `Programado · ${formatReleaseDateEs(ep.releaseDate)}`}
                          </span>
                        </div>
                        <p className="text-xs text-[#8A7665]">
                          {ep.topic} · {ep.duration} · Estreno: {formatReleaseDateEs(ep.releaseDate)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {!released && (
                          <button
                            type="button"
                            onClick={() => handleReleaseEpisodeNow(ep)}
                            className="px-3 py-1.5 rounded-lg bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-[10px] font-mono uppercase tracking-wider cursor-pointer"
                          >
                            Publicar hoy
                          </button>
                        )}
                        {ep.id !== 'ep_intro_01' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteEpisode(ep.id)}
                            title="Eliminar audio"
                            className="p-2 rounded-lg border border-[#D8CBB8] hover:border-[#6B1F2A] text-[#8A7665] hover:text-[#6B1F2A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Gumroad Automatic Webhook Setup Box */}
            <div className="p-6 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57]/60 space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E6D5B8]">
                <Lock className="w-3.5 h-3.5" />
                <span>Conexión Automática con Gumroad (Ping / Webhook)</span>
              </div>
              <h3 className="font-headline text-2xl">
                Cómo activar altas y bajas automáticas en Gumroad
              </h3>
              <p className="text-xs sm:text-sm text-[#E6D5B8] leading-relaxed">
                Copia esta URL y pégala en tu cuenta de Gumroad → <strong>Settings → Advanced → Ping</strong>. Cada vez que alguien pague, renueve o cancele <strong>ClubWolski</strong>, se activará o desactivará sola en Firestore:
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <code className="flex-1 px-4 py-3 rounded-xl bg-black/30 border border-[#B08D57]/40 text-xs font-mono text-[#F7F1E6] break-all">
                  {WEBHOOK_URL}
                </code>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(WEBHOOK_URL);
                    setCopiedWebhook(true);
                    setTimeout(() => setCopiedWebhook(false), 2000);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#6B1F2A] hover:bg-[#8B2938] text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  {copiedWebhook ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedWebhook ? '¡Copiada!' : 'Copiar URL'}</span>
                </button>
              </div>
            </div>

            {/* Add Manual Member / Courtesy Access */}
            <form
              onSubmit={handleAddManualMember}
              className="p-6 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-4"
            >
              <h3 className="font-headline text-xl text-[#2B1D14]">
                Dar acceso manual o cortesía a un correo
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Nombre de la persona..."
                  className="px-4 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#2B1D14]"
                />
                <input
                  type="email"
                  required
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="px-4 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#2B1D14]"
                />
                <button
                  type="submit"
                  disabled={savingMember}
                  className="py-2.5 px-5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  {savingMember ? 'Activando...' : '+ Activar Miembro'}
                </button>
              </div>
            </form>

            {/* Members Table */}
            <div className="rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#D8CBB8] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#6B1F2A]" />
                  <h3 className="font-headline text-xl text-[#2B1D14]">
                    Miembros de Club Wolski ({members.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-emerald-700">
                  {members.filter((m) => m.status === 'active').length} activos
                </span>
              </div>

              {members.length === 0 ? (
                <p className="p-8 text-center text-xs text-[#8A7665]">
                  Aún no hay miembros registrados. Cuando alguien pague en Gumroad (o agregues uno arriba) aparecerá aquí automáticamente.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#D8CBB8] bg-[#F7F1E6]/70 text-[10px] font-mono uppercase tracking-wider text-[#8A7665]">
                        <th className="py-3 px-5">Nombre</th>
                        <th className="py-3 px-4">Correo</th>
                        <th className="py-3 px-4">Origen</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-5 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8CBB8]/60">
                      {members.map((m) => (
                        <tr key={m.email}>
                          <td className="py-3.5 px-5 font-medium">{m.name}</td>
                          <td className="py-3.5 px-4 font-mono text-[#6B1F2A]">{m.email}</td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#8A7665]">
                            {m.source}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                                m.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-200 text-stone-600'
                              }`}
                            >
                              {m.status === 'active' ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleMemberStatus(m)}
                              className="text-xs font-mono uppercase tracking-wider text-[#6B1F2A] hover:underline cursor-pointer"
                            >
                              {m.status === 'active' ? 'Desactivar' : 'Reactivar'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Firestore Rules Helper */}
            <div className="p-6 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-lg text-[#2B1D14]">
                  Reglas de Firestore para Club Wolski (pegar una vez en Firebase Console)
                </h3>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
                    setCopiedRules(true);
                    setTimeout(() => setCopiedRules(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB8] hover:border-[#6B1F2A] text-xs font-mono cursor-pointer"
                >
                  {copiedRules ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRules ? '¡Copiadas!' : 'Copiar Reglas'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-[#2B1D14] text-[#F7F1E6] text-[11px] font-mono overflow-x-auto">
                {FIRESTORE_RULES_SNIPPET}
              </pre>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: NUEVO EPISODIO QUINCENAL (ADMIN) */}
      {showNewEpModal && (
        <div
          onClick={() => setShowNewEpModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePublishEpisode}
            className="max-w-lg w-full rounded-3xl bg-[#FAF5EC] border border-[#B08D57] p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-2xl text-[#2B1D14]">
                Publicar Episodio Quincenal
              </h3>
              <button
                type="button"
                onClick={() => setShowNewEpModal(false)}
                className="p-1 text-[#8A7665] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                value={epNum}
                onChange={(e) => setEpNum(e.target.value)}
                placeholder="Nº (ej. 02)"
                className="px-3 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
              />
              <input
                type="date"
                required
                value={epReleaseDate}
                onChange={(e) => setEpReleaseDate(e.target.value)}
                className="col-span-2 px-3 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
              />
            </div>

            <input
              type="text"
              value={epDuration}
              onChange={(e) => setEpDuration(e.target.value)}
              placeholder="Duración (ej. 25 min)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <input
              type="text"
              required
              value={epTitle}
              onChange={(e) => setEpTitle(e.target.value)}
              placeholder="Título del episodio largo..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <input
              type="text"
              value={epTopic}
              onChange={(e) => setEpTopic(e.target.value)}
              placeholder="Tema específico (ej. Inversión Patrimonial)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <input
              type="url"
              required
              value={epUrl}
              onChange={(e) => setEpUrl(e.target.value)}
              placeholder="URL directa del audio .mp3..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <textarea
              rows={3}
              value={epSummary}
              onChange={(e) => setEpSummary(e.target.value)}
              placeholder="Notas o resumen del episodio..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm resize-none"
            />

            <button
              type="submit"
              disabled={savingEp}
              className="w-full py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              {savingEp ? 'Publicando...' : 'Publicar en el Aula'}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: NUEVO EVENTO CALENDARIO (ADMIN) */}
      {showNewEventModal && (
        <div
          onClick={() => setShowNewEventModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateEvent}
            className="max-w-lg w-full rounded-3xl bg-[#FAF5EC] border border-[#B08D57] p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-2xl text-[#2B1D14]">
                Agregar al Calendario
              </h3>
              <button
                type="button"
                onClick={() => setShowNewEventModal(false)}
                className="p-1 text-[#8A7665] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Título del estreno o evento..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                placeholder="Fecha (ej. 15 de diciembre)"
                className="px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
              />
              <input
                type="text"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                placeholder="Hora (ej. 9:00 AM)"
                className="px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
              />
            </div>

            <input
              type="text"
              value={evCategory}
              onChange={(e) => setEvCategory(e.target.value)}
              placeholder="Categoría (ej. Episodio Quincenal)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <textarea
              rows={3}
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              placeholder="Descripción..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm resize-none"
            />

            <input
              type="url"
              value={evLink}
              onChange={(e) => setEvLink(e.target.value)}
              placeholder="Enlace opcional (Zoom, Meet, etc.)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm"
            />

            <button
              type="submit"
              disabled={savingEv}
              className="w-full py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              {savingEv ? 'Guardando...' : 'Guardar en Calendario'}
            </button>
          </form>
        </div>
      )}

      {/* MODAL: MI PERFIL (SUBIR FOTO DE PERFIL Y NOMBRE) */}
      {showProfileModal && (
        <div
          onClick={() => setShowProfileModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProfile}
            className="max-w-md w-full rounded-3xl bg-[#FAF5EC] border border-[#B08D57] p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A]">
                  Club Wolski
                </span>
                <h3 className="font-headline text-2xl text-[#2B1D14]">Mi Perfil</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1 text-[#8A7665] hover:text-[#2B1D14] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Avatar Preview + Upload Button */}
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="relative">
                {profileAvatarDraft ? (
                  <img
                    src={profileAvatarDraft}
                    alt={profileNameDraft || 'Foto de perfil'}
                    className="w-24 h-24 rounded-full object-cover border-2 border-[#B08D57] shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-[#6B1F2A]/15 text-[#6B1F2A] font-headline text-3xl font-bold flex items-center justify-center border-2 border-[#D8CBB8]">
                    {(profileNameDraft || session.name).charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] flex items-center justify-center shadow-md cursor-pointer transition">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="text-xs font-mono uppercase tracking-wider text-[#6B1F2A] hover:underline cursor-pointer">
                <span>{profileAvatarDraft ? 'Cambiar foto de perfil' : 'Subir foto de perfil'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5">
                Nombre visible en la comunidad
              </label>
              <input
                type="text"
                required
                value={profileNameDraft}
                onChange={(e) => setProfileNameDraft(e.target.value)}
                placeholder="Tu nombre..."
                className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] focus:outline-none"
              />
            </div>

            {profileError && (
              <p className="text-xs text-[#6B1F2A] bg-[#6B1F2A]/10 px-3 py-2 rounded-xl text-center">
                {profileError}
              </p>
            )}
            {profileSavedMsg && (
              <p className="text-xs text-emerald-800 bg-emerald-100 px-3 py-2 rounded-xl text-center font-medium">
                {profileSavedMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="w-full py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] disabled:opacity-60 text-[#F7F1E6] text-xs font-mono uppercase tracking-[0.2em] transition cursor-pointer"
            >
              {profileSaving ? 'Guardando perfil...' : 'Guardar cambios'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
