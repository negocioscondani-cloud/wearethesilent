'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  BookOpen,
  Headphones,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Volume2,
  X,
  Quote,
  FileText,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import { EPISODES_INDEX, type EpisodeIndexItem } from '@/app/audios/escuchar/page';

const GUMROAD_WORKBOOK_URL = 'https://viviennewolski.gumroad.com/l/audios-vivienne';
const STORAGE_KEY = 'vivienne_serie_directa_v1';

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function AudiosSerieDirectaPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [autoplayAll, setAutoplayAll] = useState(true);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const [completedEps, setCompletedEps] = useState<string[]>([]);
  const [showWorkbookPopup, setShowWorkbookPopup] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>('');
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef<string[]>([]);

  const currentEpisode: EpisodeIndexItem = EPISODES_INDEX[currentIndex];

  useEffect(() => {
    completedRef.current = completedEps;
  }, [completedEps]);

  // Restore listened episodes from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { completed?: string[]; lastIndex?: number };
      if (Array.isArray(parsed.completed)) {
        setCompletedEps(parsed.completed);
        completedRef.current = parsed.completed;
      }
      if (
        typeof parsed.lastIndex === 'number' &&
        parsed.lastIndex >= 0 &&
        parsed.lastIndex < EPISODES_INDEX.length
      ) {
        setCurrentIndex(parsed.lastIndex);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistState = useCallback((lastIndex: number, completed?: string[]) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lastIndex,
          completed: completed ?? completedRef.current,
        })
      );
    } catch {
      // ignore
    }
  }, []);

  const clearCountdown = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setNextCountdown(null);
  }, []);

  const playEpisodeAt = useCallback(
    (index: number, shouldPlay = true) => {
      const clamped = ((index % EPISODES_INDEX.length) + EPISODES_INDEX.length) % EPISODES_INDEX.length;
      clearCountdown();
      setCurrentIndex(clamped);
      setCurrentTime(0);
      setDurationSec(0);
      persistState(clamped);

      const audio = audioRef.current;
      if (!audio) return;
      const targetUrl = EPISODES_INDEX[clamped].audioUrl;
      if (loadedSrcRef.current !== targetUrl) {
        audio.src = targetUrl;
        loadedSrcRef.current = targetUrl;
        audio.load();
      } else {
        audio.currentTime = 0;
      }
      audio.playbackRate = playbackRate;

      if (shouldPlay) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(false);
      }
    },
    [clearCountdown, persistState, playbackRate]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearCountdown();

    if (loadedSrcRef.current !== currentEpisode.audioUrl) {
      playEpisodeAt(currentIndex, true);
      return;
    }

    if (audio.paused) {
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [clearCountdown, currentEpisode.audioUrl, currentIndex, playbackRate, playEpisodeAt]);

  const handlePlayAllFromStart = () => {
    setAutoplayAll(true);
    playEpisodeAt(0, true);
  };

  const handleEpisodeCardClick = (index: number) => {
    if (index === currentIndex && loadedSrcRef.current === EPISODES_INDEX[index].audioUrl) {
      togglePlayPause();
    } else {
      playEpisodeAt(index, true);
    }
  };

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 4) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    playEpisodeAt(currentIndex - 1, true);
  }, [currentIndex, playEpisodeAt]);

  const handleNext = useCallback(() => {
    playEpisodeAt(currentIndex + 1, true);
  }, [currentIndex, playEpisodeAt]);

  const handleSkipSeconds = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = audio.duration || durationSec || 100;
    const next = Math.max(0, Math.min(max, audio.currentTime + delta));
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.25, 1.5];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  // Audio listeners + continuous playback + final Workbook pop-up
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDurationSec(audio.duration || 0);

    const onEnded = () => {
      setIsPlaying(false);
      const epCode = EPISODES_INDEX[currentIndex].ep;
      const updated = completedRef.current.includes(epCode)
        ? completedRef.current
        : [...completedRef.current, epCode];
      setCompletedEps(updated);
      completedRef.current = updated;
      persistState(currentIndex, updated);

      // Si terminó el último episodio (Ep 10), mostrar el pop-up de venta del Workbook
      if (currentIndex >= EPISODES_INDEX.length - 1) {
        setShowWorkbookPopup(true);
        return;
      }

      // Si "Reproducir todos seguidos" está activo, pasa al siguiente automáticamente en 2 segundos
      if (autoplayAll) {
        let count = 2;
        setNextCountdown(count);
        countdownRef.current = setInterval(() => {
          count -= 1;
          if (count <= 0) {
            clearCountdown();
            playEpisodeAt(currentIndex + 1, true);
          } else {
            setNextCountdown(count);
          }
        }, 1000);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [autoplayAll, clearCountdown, currentIndex, persistState, playEpisodeAt]);

  useEffect(() => {
    return () => clearCountdown();
  }, [clearCountdown]);

  // Media Session API for lock-screen controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://wearethesilent.com';
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `Ep${currentEpisode.ep} · ${currentEpisode.title}`,
      artist: 'Vivienne Wolski',
      album: 'Dominio del Dinero y Libertad Financiera',
      artwork: [
        { src: `${origin}/images/vivianne-wolski-hero.jpg`, sizes: '512x512', type: 'image/jpeg' },
      ],
    });
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    try {
      navigator.mediaSession.setActionHandler('play', togglePlayPause);
      navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause());
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
      navigator.mediaSession.setActionHandler('nexttrack', handleNext);
    } catch {
      // ignore unsupported handlers
    }
  }, [currentEpisode, isPlaying, togglePlayPause, handlePrev, handleNext]);

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col justify-between selection:bg-[#6B1F2A] selection:text-[#F7F1E6] font-body pb-48 lg:pb-0">
      <audio ref={audioRef} preload="none" className="hidden" />

      {/* Top Editorial Navigation with direct Workbook CTA */}
      <header className="w-full px-5 md:px-10 py-4 border-b border-[#D8CBB8]/80 flex items-center justify-between gap-3 bg-[#F7F1E6]/95 sticky top-0 z-30 backdrop-blur-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#2B1D14] hover:text-[#6B1F2A] transition"
        >
          <Headphones className="w-3.5 h-3.5 text-[#6B1F2A]" />
          <span>Vivienne Wolski</span>
        </Link>

        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A]">
          <span>Serie Completa · 10 Audios Sin Espera</span>
          <span className="text-[#B08D57]">•</span>
          <span>{completedEps.length}/10 Escuchados</span>
        </div>

        <a
          href={GUMROAD_WORKBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] text-[10px] font-mono uppercase tracking-[0.2em] transition shadow-sm"
        >
          <BookOpen className="w-3 h-3" />
          <span>Cuaderno de Trabajo</span>
          <ArrowRight className="w-3 h-3" />
        </a>
      </header>

      <main className="flex-1 w-full">
        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-8 lg:pt-12 lg:pb-10">
          <div className="p-6 sm:p-9 rounded-3xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57]/60 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6B1F2A] text-[#F7F1E6] text-[10px] font-mono uppercase tracking-[0.22em]">
                  <Volume2 className="w-3 h-3" />
                  <span>Acceso Directo · 10 Episodios Completos</span>
                </span>
                <span className="text-xs font-mono text-[#E6D5B8]">
                  ~15 min en total · Reproducción continua
                </span>
              </div>

              <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl text-[#F7F1E6] leading-[1.08]">
                Dominio del Dinero y{' '}
                <span className="italic font-normal text-[#E6D5B8]">Libertad Financiera</span>
              </h1>

              <p className="text-sm sm:text-base text-[#E6D5B8]/90 leading-relaxed max-w-2xl">
                Escucha los 10 audios de Vivienne de corrido, sin registros ni esperas. Dale play una vez y deja que cada episodio te acompañe paso a paso.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handlePlayAllFromStart}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#8B2938] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition shadow-lg cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Escuchar los 10 Audios Seguidos</span>
                </button>

                <a
                  href={GUMROAD_WORKBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-4 rounded-xl border border-[#B08D57]/70 hover:bg-[#B08D57]/15 text-[#E6D5B8] font-mono text-[11px] uppercase tracking-[0.2em] transition"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Ver el Workbook (PDF + EPUB)</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <button
                type="button"
                onClick={togglePlayPause}
                className="group relative w-48 sm:w-56 aspect-[4/5] rounded-2xl overflow-hidden border border-[#B08D57] shadow-2xl cursor-pointer text-left"
                aria-label={isPlaying ? 'Pausar audio actual' : 'Reproducir audio actual'}
              >
                <Image
                  src="/images/vivianne-wolski-hero.jpg"
                  alt="Vivienne Wolski"
                  fill
                  sizes="224px"
                  className="object-cover object-top group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[#6B1F2A]/95 text-[#F7F1E6] flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                    {isPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    )}
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-center">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-mono uppercase tracking-[0.18em] text-[#E6D5B8]">
                    Ep{currentEpisode.ep} · {currentEpisode.title}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* MAIN 2-COLUMN CONTENT: EPISODES LIST + STICKY PLAYER & WORKBOOK SIDEBAR */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: 10 EPISODES LIST + MID-LIST WORKBOOK BANNER */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <h2 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                  Los 10 Episodios
                </h2>
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A]">
                  {completedEps.length}/10 Completados
                </span>
              </div>

              {EPISODES_INDEX.map((item, idx) => {
                const isActive = idx === currentIndex;
                const isDone = completedEps.includes(item.ep);

                return (
                  <React.Fragment key={item.ep}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleEpisodeCardClick(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleEpisodeCardClick(idx);
                        }
                      }}
                      className={`group p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 ${
                        isActive
                          ? 'bg-[#FAF5EC] border-[#6B1F2A] shadow-[0_14px_34px_rgba(107,31,42,0.14)] ring-1 ring-[#6B1F2A]/30'
                          : 'bg-[#FAF5EC]/80 border-[#D8CBB8] hover:border-[#B08D57] hover:bg-[#FAF5EC]'
                      }`}
                    >
                      {/* Play / Episode number badge */}
                      <div
                        className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 transition font-mono ${
                          isActive
                            ? 'bg-[#6B1F2A] text-[#F7F1E6] shadow-md'
                            : 'bg-[#2B1D14] text-[#E6D5B8] group-hover:bg-[#6B1F2A] group-hover:text-[#F7F1E6]'
                        }`}
                      >
                        {isActive && isPlaying ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-bold">
                              Ep{item.ep}
                            </span>
                            <h3 className="font-headline text-lg sm:text-xl text-[#2B1D14] group-hover:text-[#6B1F2A] transition">
                              {item.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            {isDone && (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#6B1F2A]"
                                title="Episodio escuchado"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Escuchado</span>
                              </span>
                            )}
                            <span className="text-[10.5px] font-mono px-2.5 py-0.5 rounded-full bg-[#EFE6D5] text-[#5C4A3E]">
                              {item.duration}
                            </span>
                          </div>
                        </div>

                        <p className="font-serif italic text-sm text-[#2B1D14]/90 border-l-2 border-[#B08D57] pl-3">
                          &ldquo;{item.powerQuote}&rdquo;
                        </p>

                        <p className="text-xs text-[#5C4A3E] leading-relaxed">{item.summary}</p>
                      </div>
                    </div>

                    {/* Mid-page Workbook Promo Banner right after Episode 5 */}
                    {idx === 4 && (
                      <div className="my-6 p-6 rounded-2xl bg-gradient-to-br from-[#2B1D14] to-[#3E2429] text-[#F7F1E6] border border-[#B08D57]/70 shadow-lg flex flex-col sm:flex-row items-center gap-5">
                        <div className="relative w-24 h-36 rounded-xl overflow-hidden border border-[#B08D57] shrink-0 shadow-md">
                          <Image
                            src="/images/cuaderno-vivienne-vertical.jpg"
                            alt="El Cuaderno de Trabajo de Vivienne"
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E6D5B8]">
                            <Sparkles className="w-3 h-3 text-[#B08D57]" />
                            <span>Compañero Oficial de los 10 Audios</span>
                          </span>
                          <h3 className="font-headline text-xl sm:text-2xl text-[#F7F1E6]">
                            Los audios te explican. El Cuaderno te pone a hacerlo.
                          </h3>
                          <p className="text-xs text-[#E6D5B8]/85 leading-relaxed">
                            22 páginas en PDF imprimible + versión EPUB con tus tablas reales: 25-15-50-10, auditoría de fugas, método avalancha y tu cifra de libertad.
                          </p>
                          <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                            <a
                              href={GUMROAD_WORKBOOK_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B08D57] hover:bg-[#C9A469] text-[#2B1D14] font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition"
                            >
                              <span>Obtener el Workbook</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                            <Link
                              href="/cuaderno"
                              className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#E6D5B8] underline underline-offset-4 hover:text-white"
                            >
                              Ver capítulos
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* RIGHT COLUMN (DESKTOP STICKY) / BOTTOM BAR (MOBILE FIXED): CONTINUOUS PLAYER + WORKBOOK CARD */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              {/* CONTINUOUS PLAYER */}
              <div className="fixed bottom-0 left-0 right-0 z-40 lg:static p-3 sm:p-4 lg:p-0 bg-[#2B1D14]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-t border-[#B08D57]/50 lg:border-none">
                <div className="max-w-2xl mx-auto lg:max-w-none rounded-2xl lg:rounded-3xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57]/70 shadow-2xl p-4 sm:p-5 lg:p-6 space-y-4">
                  {/* Now playing header */}
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-12 h-12 lg:w-14 lg:h-14 rounded-xl overflow-hidden border border-[#B08D57] shrink-0">
                      <Image
                        src="/images/vivianne-wolski-hero.jpg"
                        alt="Vivienne Wolski"
                        fill
                        sizes="56px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#B08D57]">
                        Sonando ahora · Episodio {currentEpisode.ep} de 10
                      </span>
                      <h3 className="font-headline text-lg lg:text-xl text-[#F7F1E6] truncate">
                        {currentEpisode.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={cyclePlaybackRate}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F7F1E6]/10 hover:bg-[#F7F1E6]/20 text-[11px] font-mono text-[#E6D5B8] transition cursor-pointer shrink-0"
                      aria-label="Cambiar velocidad de reproducción"
                    >
                      {playbackRate}x
                    </button>
                  </div>

                  {/* Quote on desktop */}
                  <div className="hidden lg:block p-4 rounded-2xl bg-[#F7F1E6]/5 border border-[#B08D57]/30">
                    <p className="font-serif italic text-sm text-[#E6D5B8] leading-relaxed">
                      &ldquo;{currentEpisode.powerQuote}&rdquo;
                    </p>
                  </div>

                  {/* Progress slider */}
                  <div className="space-y-1">
                    <input
                      type="range"
                      min={0}
                      max={durationSec || 100}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="Progreso del audio"
                      className="w-full accent-[#B08D57] h-1.5 bg-[#5C4A3E] rounded-lg cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#E6D5B8]/80">
                      <span>{formatSeconds(currentTime)}</span>
                      <span>{durationSec ? formatSeconds(durationSec) : currentEpisode.duration}</span>
                    </div>
                  </div>

                  {/* Main controls */}
                  <div className="flex items-center justify-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="w-10 h-10 rounded-full bg-[#F7F1E6]/10 hover:bg-[#F7F1E6]/20 text-[#E6D5B8] flex items-center justify-center transition cursor-pointer"
                      aria-label="Episodio anterior"
                    >
                      <SkipBack className="w-4 h-4 fill-current" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSkipSeconds(-10)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F7F1E6]/10 hover:bg-[#F7F1E6]/20 text-[10px] font-mono text-[#E6D5B8] inline-flex items-center gap-1 transition cursor-pointer"
                      aria-label="Retroceder 10 segundos"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>10s</span>
                    </button>

                    <button
                      type="button"
                      onClick={togglePlayPause}
                      className="w-14 h-14 rounded-full bg-[#6B1F2A] hover:bg-[#8B2938] text-[#F7F1E6] flex items-center justify-center shadow-lg transition transform hover:scale-105 cursor-pointer"
                      aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6 fill-current" />
                      ) : (
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSkipSeconds(10)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F7F1E6]/10 hover:bg-[#F7F1E6]/20 text-[10px] font-mono text-[#E6D5B8] transition cursor-pointer"
                      aria-label="Adelantar 10 segundos"
                    >
                      +10s
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="w-10 h-10 rounded-full bg-[#F7F1E6]/10 hover:bg-[#F7F1E6]/20 text-[#E6D5B8] flex items-center justify-center transition cursor-pointer"
                      aria-label="Episodio siguiente"
                    >
                      <SkipForward className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Continuous autoplay toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#F7F1E6]/10 text-[11px] font-mono text-[#E6D5B8]">
                    <span>Reproducir todos seguidos</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoplayAll}
                      onClick={() => {
                        clearCountdown();
                        setAutoplayAll((prev) => !prev);
                      }}
                      className={`relative w-10 h-5 rounded-full transition cursor-pointer ${
                        autoplayAll ? 'bg-[#B08D57]' : 'bg-[#5C4A3E]'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-[#F7F1E6] transform transition ${
                          autoplayAll ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {nextCountdown !== null && (
                    <div className="text-center text-[11px] font-mono uppercase tracking-[0.18em] text-[#B08D57] bg-[#B08D57]/15 py-1.5 rounded-lg">
                      Siguiente episodio en {nextCountdown} s…
                    </div>
                  )}
                </div>
              </div>

              {/* SIDEBAR WORKBOOK OFFER CARD (visible on desktop & below list on mobile) */}
              <div className="rounded-3xl bg-[#FAF5EC] border-2 border-[#B08D57]/70 p-6 shadow-[0_20px_50px_rgba(43,29,20,0.08)] space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-28 rounded-xl overflow-hidden border border-[#B08D57] shrink-0 shadow-md">
                    <Image
                      src="/images/cuaderno-vivienne-vertical.jpg"
                      alt="El Cuaderno de Trabajo de Vivienne"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-block text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A] font-bold">
                      Workbook Oficial · PDF + EPUB
                    </span>
                    <h3 className="font-headline text-xl text-[#2B1D14] leading-snug">
                      El Cuaderno de Trabajo de Vivienne
                    </h3>
                    <p className="text-xs text-[#5C4A3E]">
                      Lleva cada episodio a tus números reales.
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-[#5C4A3E]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0 mt-0.5" />
                    <span>PDF de 22 páginas listo para imprimir o llenar</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0 mt-0.5" />
                    <span>Versión EPUB para leer en celular o tablet</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0 mt-0.5" />
                    <span>Talleres paso a paso y tu Plan de 30 días</span>
                  </li>
                </ul>

                <div className="space-y-2.5">
                  <a
                    href={GUMROAD_WORKBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-[11px] uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <span>Descargar el Workbook Ahora</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href="/cuaderno"
                    className="block text-center text-[11px] font-mono uppercase tracking-[0.18em] text-[#6B1F2A] hover:text-[#2B1D14] transition"
                  >
                    Ver todos los detalles del Cuaderno →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* FULL BOTTOM WORKBOOK SALES BANNER */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#FAF5EC] py-16">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="rounded-3xl bg-[#2B1D14] text-[#F7F1E6] border-2 border-[#B08D57] p-7 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-2xl">
              <div className="md:col-span-4 flex justify-center">
                <a
                  href={GUMROAD_WORKBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-48 sm:w-56 aspect-[9/14] rounded-2xl overflow-hidden border-2 border-[#B08D57] shadow-2xl block group"
                >
                  <Image
                    src="/images/cuaderno-vivienne-vertical.jpg"
                    alt="El Cuaderno de Trabajo de Vivienne Wolski"
                    fill
                    sizes="224px"
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                </a>
              </div>

              <div className="md:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B08D57]/20 text-[#E6D5B8] text-[10px] font-mono uppercase tracking-[0.24em]">
                  <Sparkles className="w-3 h-3 text-[#B08D57]" />
                  <span>El Siguiente Paso Natural</span>
                </div>

                <h2 className="font-headline text-3xl sm:text-4xl text-[#F7F1E6] leading-tight">
                  &ldquo;Un presupuesto no es un castigo, cariño. Es decidir adónde va tu dinero antes de que llegue.&rdquo;
                </h2>

                <p className="text-sm text-[#E6D5B8]/90 leading-relaxed">
                  Los audios te dan la claridad. <strong>El Cuaderno de Trabajo de Vivienne</strong> te sienta con papel, lápiz y tus cifras reales para aplicar el sistema 25-15-50-10, auditar tus fugas, ordenar tus deudas y calcular tu cifra exacta de libertad.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#E6D5B8]">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#B08D57] shrink-0" />
                    <span>PDF de 22 páginas imprimible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#B08D57] shrink-0" />
                    <span>EPUB para celular y tablet</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href={GUMROAD_WORKBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#B08D57] hover:bg-[#C9A469] text-[#2B1D14] font-mono text-xs font-bold uppercase tracking-[0.22em] transition shadow-lg"
                  >
                    <span>Obtener El Cuaderno de Trabajo</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowWorkbookPopup(true)}
                    className="text-xs font-mono uppercase tracking-[0.18em] text-[#E6D5B8] underline underline-offset-4 hover:text-white cursor-pointer"
                  >
                    Ver vista rápida
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full px-6 md:px-12 py-6 border-t border-[#D8CBB8]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.22em] text-[#8A7665]">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-[#2B1D14] transition">
            Vivienne Wolski
          </Link>
          <span>·</span>
          <Link href="/cuaderno" className="hover:text-[#2B1D14] transition">
            Cuaderno de Trabajo
          </Link>
          <span>·</span>
          <Link href="/diario" className="hover:text-[#2B1D14] transition">
            El Blog de Vivi
          </Link>
        </div>
        <span>© {new Date().getFullYear()} Vivienne Wolski</span>
      </footer>

      {/* POP-UP DE VENTA DEL WORKBOOK AL FINALIZAR EL ÚLTIMO AUDIO */}
      {showWorkbookPopup && (
        <div
          onClick={() => setShowWorkbookPopup(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E140E]/80 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Obtén el Cuaderno de Trabajo de Vivienne"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-[#FAF5EC] border-2 border-[#B08D57] shadow-[0_30px_90px_rgba(0,0,0,0.5)] overflow-hidden text-[#2B1D14]"
          >
            <div className="bg-[#2B1D14] text-[#F7F1E6] px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#E6D5B8]">
                <Sparkles className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>¡Completaste los 10 Audios de Vivienne!</span>
              </div>
              <button
                type="button"
                onClick={() => setShowWorkbookPopup(false)}
                className="w-8 h-8 rounded-full bg-[#F7F1E6]/10 hover:bg-[#6B1F2A] text-[#F7F1E6] flex items-center justify-center transition cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-28 h-40 rounded-2xl overflow-hidden border-2 border-[#B08D57] shadow-lg shrink-0">
                  <Image
                    src="/images/cuaderno-vivienne-vertical.jpg"
                    alt="El Cuaderno de Trabajo de Vivienne"
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <h3 className="font-headline text-2xl sm:text-3xl text-[#2B1D14] leading-tight">
                    Ahora llévalo a tus números reales, cariño.
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                    Los audios te explican. <strong>El Cuaderno de Trabajo de Vivienne</strong> te pone a hacerlo con talleres prácticos, ejemplos resueltos y tu plan de 30 días.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] space-y-2 text-xs text-[#2B1D14]">
                <div className="flex items-center gap-2">
                  <Quote className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                  <span className="font-serif italic text-sm">
                    &ldquo;No te rindas antes de llegar, cariño.&rdquo; — Vivienne
                  </span>
                </div>
                <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#5C4A3E]">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6B1F2A]" />
                    PDF imprimible (22 págs.)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6B1F2A]" />
                    Versión EPUB incluida
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={GUMROAD_WORKBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>Obtener El Cuaderno de Trabajo Ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <Link
                  href="/cuaderno"
                  className="block w-full py-2.5 text-center text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] hover:text-[#2B1D14] transition"
                >
                  Ver todos los capítulos del Cuaderno →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
