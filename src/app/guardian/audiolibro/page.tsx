'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface Story {
  id: number;
  numberLabel: string;
  title: string;
  duration: string;
  lesson: string;
  audio: string;
  image: string;
}

interface SavedProgress {
  index: number;
  time: number;
  completed: number[];
}

const STORAGE_KEY = 'gdt_audiolibro_progress_v1';
const APP_URL = 'https://wearethesilent.com/guardian';

const STORIES: Story[] = [
  {
    id: 1,
    numberLabel: '01',
    title: 'El mercado sin monedas',
    duration: '1:22',
    lesson: 'El dinero es un acuerdo',
    audio: '/audio/guardian-audiolibro/cuento-01.mp3',
    image: '/images/guardian-audiolibro/cuento-01-el-mercado-sin-monedas.jpg',
  },
  {
    id: 2,
    numberLabel: '02',
    title: 'Los cofres que hablaban',
    duration: '1:34',
    lesson: 'Necesito o quiero',
    audio: '/audio/guardian-audiolibro/cuento-02.mp3',
    image: '/images/guardian-audiolibro/cuento-02-los-cofres-que-hablaban.jpg',
  },
  {
    id: 3,
    numberLabel: '03',
    title: 'Los tres frascos mágicos',
    duration: '1:15',
    lesson: 'Gastar, ahorrar y compartir',
    audio: '/audio/guardian-audiolibro/cuento-03.mp3',
    image: '/images/guardian-audiolibro/cuento-03-los-tres-frascos-magicos.jpg',
  },
  {
    id: 4,
    numberLabel: '04',
    title: 'El guardián de la torre',
    duration: '1:23',
    lesson: 'La paciencia es un superpoder',
    audio: '/audio/guardian-audiolibro/cuento-04.mp3',
    image: '/images/guardian-audiolibro/cuento-04-el-guardian-de-la-torre.jpg',
  },
  {
    id: 5,
    numberLabel: '05',
    title: 'La limonada del pueblo',
    duration: '1:11',
    lesson: 'El dinero se gana ayudando',
    audio: '/audio/guardian-audiolibro/cuento-05.mp3',
    image: '/images/guardian-audiolibro/cuento-05-la-limonada-del-pueblo.jpg',
  },
  {
    id: 6,
    numberLabel: '06',
    title: 'Los frijoles de oro',
    duration: '1:13',
    lesson: 'Lo ahorrado crece',
    audio: '/audio/guardian-audiolibro/cuento-06.mp3',
    image: '/images/guardian-audiolibro/cuento-06-los-frijoles-de-oro.jpg',
  },
  {
    id: 7,
    numberLabel: '07',
    title: 'Los pequeños detectives',
    duration: '1:14',
    lesson: 'Comparar antes de comprar',
    audio: '/audio/guardian-audiolibro/cuento-07.mp3',
    image: '/images/guardian-audiolibro/cuento-07-los-pequenos-detectives.jpg',
  },
  {
    id: 8,
    numberLabel: '08',
    title: 'El troll del puente',
    duration: '1:30',
    lesson: 'Lo prestado no es tuyo',
    audio: '/audio/guardian-audiolibro/cuento-08.mp3',
    image: '/images/guardian-audiolibro/cuento-08-el-troll-del-puente.jpg',
  },
  {
    id: 9,
    numberLabel: '09',
    title: 'El pergamino de la familia',
    duration: '1:11',
    lesson: 'Las metas se escriben juntos',
    audio: '/audio/guardian-audiolibro/cuento-09.mp3',
    image: '/images/guardian-audiolibro/cuento-09-el-pergamino-de-la-familia.jpg',
  },
  {
    id: 10,
    numberLabel: '10',
    title: 'El cofre del espejo',
    duration: '1:15',
    lesson: 'Lo que se enseña no se olvida',
    audio: '/audio/guardian-audiolibro/cuento-10.mp3',
    image: '/images/guardian-audiolibro/cuento-10-el-cofre-del-espejo.jpg',
  },
];

const STARS = [
  { top: '3%', left: '8%', size: 3, delay: '0s', duration: '3.6s' },
  { top: '6%', left: '22%', size: 2, delay: '1.1s', duration: '4.4s' },
  { top: '4%', left: '46%', size: 4, delay: '0.4s', duration: '5.1s' },
  { top: '9%', left: '68%', size: 2.5, delay: '1.8s', duration: '3.9s' },
  { top: '5%', left: '86%', size: 3.5, delay: '0.7s', duration: '4.8s' },
  { top: '14%', left: '12%', size: 2, delay: '2.2s', duration: '4.2s' },
  { top: '17%', left: '34%', size: 3, delay: '0.9s', duration: '5.4s' },
  { top: '15%', left: '79%', size: 2, delay: '1.5s', duration: '3.7s' },
  { top: '21%', left: '92%', size: 3, delay: '2.6s', duration: '4.9s' },
  { top: '27%', left: '5%', size: 3.5, delay: '0.2s', duration: '5.2s' },
  { top: '33%', left: '18%', size: 2, delay: '1.9s', duration: '4.1s' },
  { top: '31%', left: '88%', size: 2.5, delay: '0.6s', duration: '4.6s' },
  { top: '42%', left: '4%', size: 2.5, delay: '1.3s', duration: '3.8s' },
  { top: '48%', left: '94%', size: 3.5, delay: '2.1s', duration: '5.3s' },
  { top: '56%', left: '7%', size: 3, delay: '0.5s', duration: '4.7s' },
  { top: '63%', left: '91%', size: 2, delay: '1.7s', duration: '4.0s' },
  { top: '71%', left: '10%', size: 2.5, delay: '2.4s', duration: '5.0s' },
  { top: '76%', left: '85%', size: 3.5, delay: '0.8s', duration: '4.5s' },
  { top: '84%', left: '15%', size: 3, delay: '1.4s', duration: '4.3s' },
  { top: '89%', left: '74%', size: 2.5, delay: '2.0s', duration: '5.5s' },
  { top: '93%', left: '42%', size: 3, delay: '0.3s', duration: '4.2s' },
  { top: '95%', left: '90%', size: 2, delay: '1.6s', duration: '3.9s' },
];

type SleepMinutes = 0 | 15 | 30 | 45;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function readSavedProgress(): SavedProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const idx =
      typeof parsed.index === 'number' && parsed.index >= 0 && parsed.index < STORIES.length
        ? parsed.index
        : 0;
    const time = typeof parsed.time === 'number' && parsed.time >= 0 ? parsed.time : 0;
    const completed = Array.isArray(parsed.completed)
      ? parsed.completed.filter((id): id is number => typeof id === 'number')
      : [];
    return { index: idx, time, completed };
  } catch {
    return null;
  }
}

function writeSavedProgress(data: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export default function GuardianAudiolibroPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const [sleepOption, setSleepOption] = useState<SleepMinutes>(0);
  const [sleepRemaining, setSleepRemaining] = useState<number | null>(null);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [resumePrompt, setResumePrompt] = useState<{ index: number; time: number } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>('');
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const isSeekingRef = useRef(false);
  const lastSavedSecRef = useRef<number>(-1);
  const completedIdsRef = useRef<number[]>([]);
  const autoplayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sleepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentStory = STORIES[currentIndex];
  const allCompleted = completedIds.length >= STORIES.length;

  useEffect(() => {
    completedIdsRef.current = completedIds;
  }, [completedIds]);

  // Restore saved progress on mount
  useEffect(() => {
    const saved = readSavedProgress();
    if (!saved) return;
    setCompletedIds(saved.completed);
    completedIdsRef.current = saved.completed;
    setCurrentIndex(saved.index);
    setCurrentTime(saved.time);
    if (saved.index > 0 || saved.time >= 3) {
      setResumePrompt({ index: saved.index, time: saved.time });
    }
  }, []);

  const persistProgress = useCallback((index: number, time: number, completed?: number[]) => {
    writeSavedProgress({
      index,
      time: Math.floor(time),
      completed: completed ?? completedIdsRef.current,
    });
  }, []);

  const clearAutoplayTimer = useCallback(() => {
    if (autoplayTimerRef.current) {
      clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
    setNextCountdown(null);
  }, []);

  const clearFadeTimer = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    setIsFadingOut(false);
    if (audioRef.current) {
      audioRef.current.volume = 1;
    }
  }, []);

  const clearSleepTimer = useCallback(() => {
    if (sleepIntervalRef.current) {
      clearInterval(sleepIntervalRef.current);
      sleepIntervalRef.current = null;
    }
    setSleepRemaining(null);
    clearFadeTimer();
  }, [clearFadeTimer]);

  const startFadeOutAndPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    setIsFadingOut(true);

    const fadeDurationMs = 20000;
    const stepMs = 250;
    const steps = fadeDurationMs / stepMs;
    const startVolume = audio.volume || 1;
    let currentStep = 0;

    fadeIntervalRef.current = setInterval(() => {
      currentStep += 1;
      const nextVol = Math.max(0, startVolume * (1 - currentStep / steps));
      audio.volume = nextVol;

      if (currentStep >= steps || nextVol <= 0.005) {
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = null;
        }
        audio.pause();
        audio.volume = 1;
        setIsPlaying(false);
        setIsFadingOut(false);
        setSleepOption(0);
        setSleepRemaining(null);
      }
    }, stepMs);
  }, []);

  const selectSleepTimer = useCallback(
    (minutes: SleepMinutes) => {
      clearSleepTimer();
      setSleepOption(minutes);
      if (minutes === 0) return;

      const endTime = Date.now() + minutes * 60 * 1000;
      setSleepRemaining(minutes * 60);

      sleepIntervalRef.current = setInterval(() => {
        const secsLeft = Math.ceil((endTime - Date.now()) / 1000);
        if (secsLeft <= 0) {
          if (sleepIntervalRef.current) {
            clearInterval(sleepIntervalRef.current);
            sleepIntervalRef.current = null;
          }
          setSleepRemaining(0);
          startFadeOutAndPause();
        } else {
          setSleepRemaining(secsLeft);
        }
      }, 1000);
    },
    [clearSleepTimer, startFadeOutAndPause]
  );

  const playStoryAtIndex = useCallback(
    (index: number, shouldPlay = true, startTime = 0) => {
      const clamped = ((index % STORIES.length) + STORIES.length) % STORIES.length;
      clearAutoplayTimer();
      clearFadeTimer();
      setResumePrompt(null);
      setCurrentIndex(clamped);
      setCurrentTime(startTime);
      setDuration(0);

      const audio = audioRef.current;
      if (!audio) return;

      const targetSrc = STORIES[clamped].audio;
      if (loadedSrcRef.current !== targetSrc) {
        audio.src = targetSrc;
        loadedSrcRef.current = targetSrc;
        audio.load();
      }

      const seekAndPlay = () => {
        if (startTime > 0 && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(startTime, Math.max(0, audio.duration - 1));
        } else if (startTime > 0) {
          audio.currentTime = startTime;
        }
        audio.volume = 1;
        if (shouldPlay) {
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      };

      if (startTime > 0 && audio.readyState < 1) {
        const onMeta = () => {
          audio.removeEventListener('loadedmetadata', onMeta);
          seekAndPlay();
        };
        audio.addEventListener('loadedmetadata', onMeta);
      } else {
        seekAndPlay();
      }

      persistProgress(clamped, startTime);
    },
    [clearAutoplayTimer, clearFadeTimer, persistProgress]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearAutoplayTimer();
    setResumePrompt(null);

    if (loadedSrcRef.current !== STORIES[currentIndex].audio) {
      playStoryAtIndex(currentIndex, true, currentTime);
      return;
    }

    if (audio.paused) {
      clearFadeTimer();
      audio.volume = 1;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
      persistProgress(currentIndex, audio.currentTime || 0);
    }
  }, [clearAutoplayTimer, clearFadeTimer, currentIndex, currentTime, persistProgress, playStoryAtIndex]);

  const handleResumeSaved = useCallback(() => {
    if (!resumePrompt) return;
    playStoryAtIndex(resumePrompt.index, true, resumePrompt.time);
  }, [resumePrompt, playStoryAtIndex]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (index === currentIndex && loadedSrcRef.current === STORIES[index].audio) {
        togglePlay();
      } else {
        playStoryAtIndex(index, true, 0);
      }
    },
    [currentIndex, togglePlay, playStoryAtIndex]
  );

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 4) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    playStoryAtIndex(currentIndex - 1, true, 0);
  }, [currentIndex, playStoryAtIndex]);

  const handleNext = useCallback(() => {
    playStoryAtIndex(currentIndex + 1, true, 0);
  }, [currentIndex, playStoryAtIndex]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const onTimeUpdate = () => {
      if (!isSeekingRef.current) {
        const t = audio.currentTime || 0;
        setCurrentTime(t);
        const wholeSec = Math.floor(t);
        if (wholeSec !== lastSavedSecRef.current && wholeSec % 2 === 0) {
          lastSavedSecRef.current = wholeSec;
          persistProgress(currentIndex, t);
        }
      }
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => {
      setIsPlaying(false);
      persistProgress(currentIndex, audio.currentTime || 0);
    };

    const onEnded = () => {
      setIsPlaying(false);
      const storyId = STORIES[currentIndex].id;
      const updatedCompleted = completedIdsRef.current.includes(storyId)
        ? completedIdsRef.current
        : [...completedIdsRef.current, storyId];
      setCompletedIds(updatedCompleted);
      completedIdsRef.current = updatedCompleted;
      persistProgress(currentIndex, 0, updatedCompleted);

      if (autoplay && currentIndex < STORIES.length - 1) {
        let count = 3;
        setNextCountdown(count);
        autoplayTimerRef.current = setInterval(() => {
          count -= 1;
          if (count <= 0) {
            clearAutoplayTimer();
            playStoryAtIndex(currentIndex + 1, true, 0);
          } else {
            setNextCountdown(count);
          }
        }, 1000);
      }
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, [autoplay, currentIndex, clearAutoplayTimer, persistProgress, playStoryAtIndex]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearAutoplayTimer();
      clearSleepTimer();
    };
  }, [clearAutoplayTimer, clearSleepTimer]);

  // Media Session API for lock screen controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://wearethesilent.com';
    const artworkUrl = `${origin}${currentStory.image}`;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${currentStory.numberLabel}. ${currentStory.title}`,
      artist: 'Vivienne Wolski',
      album: 'El Pequeño Guardián del Tesoro · Cuentos para dormir',
      artwork: [
        { src: artworkUrl, sizes: '512x512', type: 'image/jpeg' },
        { src: artworkUrl, sizes: '1024x1024', type: 'image/jpeg' },
      ],
    });

    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (loadedSrcRef.current !== currentStory.audio) {
          playStoryAtIndex(currentIndex, true, currentTime);
          return;
        }
        const audio = audioRef.current;
        if (audio) {
          audio.volume = 1;
          audio.play().catch(() => {});
        }
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
      navigator.mediaSession.setActionHandler('nexttrack', handleNext);
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (audioRef.current && typeof details.seekTime === 'number') {
          audioRef.current.currentTime = details.seekTime;
          setCurrentTime(details.seekTime);
        }
      });
    } catch {
      // Some browsers don't support all action handlers
    }
  }, [currentStory, currentIndex, currentTime, isPlaying, handlePrev, handleNext, playStoryAtIndex]);

  // Progress bar seek (pointer/touch drag + keyboard)
  const seekFromClientX = useCallback(
    (clientX: number) => {
      const bar = progressBarRef.current;
      const audio = audioRef.current;
      if (!bar || !audio || !audio.duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const newTime = ratio * audio.duration;
      audio.currentTime = newTime;
      setCurrentTime(newTime);
      persistProgress(currentIndex, newTime);
    },
    [currentIndex, persistProgress]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isSeekingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    seekFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    isSeekingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleProgressKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    let nextTime = audio.currentTime;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextTime = Math.min(audio.duration, audio.currentTime + 5);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextTime = Math.max(0, audio.currentTime - 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextTime = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextTime = audio.duration;
    } else {
      return;
    }
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    persistProgress(currentIndex, nextTime);
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Playfair+Display:ital,wght@0,600;0,700;1,400;1,600&display=swap"
        rel="stylesheet"
      />

      <style>{`
        .gdt-root,
        .gdt-root * {
          box-sizing: border-box;
        }

        .gdt-root {
          position: relative;
          min-height: 100vh;
          background: radial-gradient(ellipse at top, #2A2550 0%, #1E1B3A 55%, #141229 100%);
          color: #FBF6EC;
          font-family: 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
          padding-bottom: 245px;
          -webkit-font-smoothing: antialiased;
        }

        .gdt-root button:focus-visible,
        .gdt-root a:focus-visible,
        .gdt-root [tabindex]:focus-visible {
          outline: 3px solid #E8C97A;
          outline-offset: 2px;
        }

        .gdt-stars {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .gdt-star {
          position: absolute;
          border-radius: 9999px;
          background: #E8C97A;
          box-shadow: 0 0 8px rgba(232, 201, 122, 0.85);
          animation-name: gdt-twinkle;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
          opacity: 0.25;
        }

        @keyframes gdt-twinkle {
          0%, 100% {
            opacity: 0.18;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.25);
          }
        }

        .gdt-container {
          position: relative;
          z-index: 1;
          max-width: 1120px;
          margin: 0 auto;
          padding: 28px 18px 40px;
        }

        .gdt-header {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 28px;
        }

        .gdt-cover-wrap {
          width: 100%;
          max-width: 340px;
          margin: 0 auto 22px;
          border-radius: 24px;
          overflow: hidden;
          border: 2px solid rgba(184, 145, 58, 0.55);
          box-shadow: 0 22px 50px rgba(7, 6, 18, 0.55), 0 0 36px rgba(184, 145, 58, 0.16);
          transition: transform 0.6s ease, box-shadow 0.6s ease;
        }

        .gdt-cover-wrap:hover {
          transform: translateY(-2px);
          box-shadow: 0 26px 56px rgba(7, 6, 18, 0.65), 0 0 44px rgba(184, 145, 58, 0.24);
        }

        .gdt-cover-img {
          display: block;
          width: 100%;
          height: auto;
        }

        .gdt-eyebrow {
          display: inline-block;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #E8C97A;
          background: rgba(184, 145, 58, 0.14);
          border: 1px solid rgba(184, 145, 58, 0.38);
          padding: 6px 16px;
          border-radius: 9999px;
          margin-bottom: 14px;
        }

        .gdt-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2rem, 5.5vw, 3.1rem);
          line-height: 1.16;
          font-weight: 700;
          color: #FBF6EC;
          margin: 0 0 14px;
          text-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
        }

        .gdt-title-italic {
          font-style: italic;
          font-weight: 600;
          color: #E8C97A;
        }

        .gdt-welcome {
          font-family: 'Playfair Display', Georgia, serif;
          font-style: italic;
          font-size: clamp(1rem, 2.4vw, 1.18rem);
          line-height: 1.65;
          color: rgba(251, 246, 236, 0.88);
          margin: 0 auto 20px;
          max-width: 560px;
        }

        .gdt-status-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 8px;
        }

        .gdt-counter-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(251, 246, 236, 0.1);
          border: 1px solid rgba(232, 201, 122, 0.38);
          color: #FBF6EC;
          font-size: 0.9rem;
          font-weight: 700;
          padding: 8px 16px;
          border-radius: 9999px;
        }

        .gdt-resume-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(145deg, #CFA64A, #B8913A);
          color: #FBF6EC;
          border: none;
          font-family: 'Nunito', sans-serif;
          font-size: 0.9rem;
          font-weight: 800;
          padding: 9px 18px;
          border-radius: 9999px;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(184, 145, 58, 0.38);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .gdt-resume-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(184, 145, 58, 0.5);
        }

        /* Celebration card */
        .gdt-celebration {
          max-width: 680px;
          margin: 0 auto 28px;
          background: #FBF6EC;
          color: #4A2340;
          border: 2px solid #B8913A;
          border-radius: 24px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 16px;
          box-shadow: 0 18px 44px rgba(184, 145, 58, 0.25), 0 0 0 4px rgba(184, 145, 58, 0.15);
        }

        .gdt-celebration-img {
          width: 112px;
          height: 112px;
          border-radius: 20px;
          object-fit: cover;
          border: 2px solid #B8913A;
          box-shadow: 0 10px 24px rgba(74, 35, 64, 0.2);
          flex-shrink: 0;
        }

        .gdt-celebration-badge {
          display: inline-block;
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #B8913A;
          margin-bottom: 6px;
        }

        .gdt-celebration-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.4rem;
          font-weight: 700;
          color: #4A2340;
          margin: 0 0 6px;
          line-height: 1.25;
        }

        .gdt-celebration-text {
          margin: 0;
          font-size: 0.94rem;
          color: rgba(74, 35, 64, 0.82);
        }

        .gdt-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
          align-items: start;
        }

        .gdt-list-section {
          order: 1;
        }

        .gdt-list-heading {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.25rem;
          color: #E8C97A;
          margin: 0 0 14px 4px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .gdt-list-count {
          font-family: 'Nunito', sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
          color: rgba(251, 246, 236, 0.68);
        }

        .gdt-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .gdt-card {
          width: 100%;
          text-align: left;
          background: #FBF6EC;
          color: #4A2340;
          border: 2px solid transparent;
          border-radius: 20px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          box-shadow: 0 10px 28px rgba(10, 8, 24, 0.3);
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, background-color 0.35s ease;
        }

        .gdt-card:hover {
          transform: translateY(-2px);
          border-color: rgba(184, 145, 58, 0.55);
          box-shadow: 0 14px 32px rgba(10, 8, 24, 0.42);
        }

        .gdt-card-active {
          border-color: #B8913A;
          background: #FFFDF8;
          box-shadow: 0 14px 36px rgba(184, 145, 58, 0.28), 0 0 0 3px rgba(184, 145, 58, 0.22);
        }

        .gdt-card-thumb-wrap {
          position: relative;
          flex-shrink: 0;
          width: 72px;
          height: 72px;
          border-radius: 14px;
          overflow: hidden;
          background: #EFE4D0;
          border: 1px solid rgba(74, 35, 64, 0.1);
        }

        .gdt-card-thumb {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .gdt-card-num {
          position: absolute;
          top: 5px;
          left: 5px;
          background: rgba(30, 27, 58, 0.86);
          color: #E8C97A;
          font-size: 11px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 9999px;
          line-height: 1.3;
        }

        .gdt-card-done-star {
          position: absolute;
          bottom: 5px;
          right: 5px;
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          background: #B8913A;
          color: #FBF6EC;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(30, 27, 58, 0.45);
        }

        .gdt-card-body {
          flex: 1;
          min-width: 0;
        }

        .gdt-card-top {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 4px;
        }

        .gdt-card-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.08rem;
          font-weight: 700;
          color: #4A2340;
          margin: 0;
          line-height: 1.25;
        }

        .gdt-card-duration {
          flex-shrink: 0;
          font-size: 0.8rem;
          font-weight: 700;
          color: #B8913A;
          background: rgba(184, 145, 58, 0.12);
          padding: 2px 9px;
          border-radius: 9999px;
        }

        .gdt-card-lesson {
          margin: 0;
          font-size: 0.88rem;
          color: rgba(74, 35, 64, 0.78);
          line-height: 1.35;
        }

        .gdt-card-status {
          flex-shrink: 0;
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(74, 35, 64, 0.06);
          color: #4A2340;
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .gdt-card-active .gdt-card-status {
          background: #B8913A;
          color: #FBF6EC;
        }

        .gdt-waves {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 2.5px;
          height: 14px;
        }

        .gdt-wave-bar {
          width: 3px;
          border-radius: 3px;
          background: currentColor;
          animation: gdt-wave 1.05s ease-in-out infinite;
        }

        .gdt-wave-bar:nth-child(1) {
          height: 6px;
          animation-delay: 0s;
        }

        .gdt-wave-bar:nth-child(2) {
          height: 13px;
          animation-delay: 0.18s;
        }

        .gdt-wave-bar:nth-child(3) {
          height: 9px;
          animation-delay: 0.36s;
        }

        .gdt-waves-paused .gdt-wave-bar {
          animation: none;
          height: 5px;
        }

        @keyframes gdt-wave {
          0%, 100% {
            transform: scaleY(0.45);
          }
          50% {
            transform: scaleY(1);
          }
        }

        /* Main Player - Fixed bottom on mobile */
        .gdt-player-col {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 40;
          padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
          background: linear-gradient(to top, rgba(20, 18, 41, 0.98) 78%, rgba(20, 18, 41, 0));
        }

        .gdt-player {
          max-width: 720px;
          margin: 0 auto;
          background: #FBF6EC;
          color: #4A2340;
          border-radius: 24px;
          border: 2px solid rgba(184, 145, 58, 0.65);
          box-shadow: 0 -10px 40px rgba(7, 6, 18, 0.55), 0 0 30px rgba(184, 145, 58, 0.18);
          padding: 14px 16px;
        }

        .gdt-player-now {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 10px;
        }

        .gdt-player-art {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          object-fit: cover;
          border: 1.5px solid rgba(184, 145, 58, 0.5);
          flex-shrink: 0;
        }

        .gdt-player-meta {
          min-width: 0;
          flex: 1;
        }

        .gdt-player-kicker {
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #B8913A;
          margin: 0 0 2px;
        }

        .gdt-player-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.05rem;
          font-weight: 700;
          color: #4A2340;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .gdt-player-lesson {
          display: none;
          font-size: 0.88rem;
          color: rgba(74, 35, 64, 0.78);
          margin: 4px 0 0;
        }

        .gdt-progress-wrap {
          margin-bottom: 10px;
        }

        .gdt-progress-track {
          position: relative;
          height: 22px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: none;
        }

        .gdt-progress-rail {
          width: 100%;
          height: 7px;
          background: rgba(74, 35, 64, 0.14);
          border-radius: 9999px;
          overflow: hidden;
        }

        .gdt-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #B8913A, #D8B45A);
          border-radius: 9999px;
          transition: width 0.12s linear;
        }

        .gdt-progress-thumb {
          position: absolute;
          top: 50%;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #B8913A;
          border: 3px solid #FBF6EC;
          box-shadow: 0 2px 8px rgba(74, 35, 64, 0.35);
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .gdt-times {
          display: flex;
          justify-content: space-between;
          font-size: 0.76rem;
          font-weight: 700;
          color: rgba(74, 35, 64, 0.72);
          margin-top: -2px;
        }

        .gdt-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin-bottom: 10px;
        }

        .gdt-btn-skip {
          width: 46px;
          height: 46px;
          border-radius: 9999px;
          border: 1.5px solid rgba(74, 35, 64, 0.16);
          background: #FFFFFF;
          color: #4A2340;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
        }

        .gdt-btn-skip:hover {
          background: #F4EAD6;
          border-color: #B8913A;
          transform: scale(1.05);
        }

        .gdt-btn-play {
          width: 64px;
          height: 64px;
          border-radius: 9999px;
          border: none;
          background: linear-gradient(145deg, #CFA64A, #B8913A);
          color: #FBF6EC;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(184, 145, 58, 0.45);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .gdt-btn-play:hover {
          transform: scale(1.06);
          box-shadow: 0 12px 28px rgba(184, 145, 58, 0.58);
        }

        .gdt-btn-play:active,
        .gdt-btn-skip:active {
          transform: scale(0.96);
        }

        .gdt-options {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 10px;
          border-top: 1px solid rgba(74, 35, 64, 0.12);
        }

        .gdt-toggle-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          color: #4A2340;
          cursor: pointer;
          user-select: none;
        }

        .gdt-switch {
          position: relative;
          width: 40px;
          height: 22px;
          border-radius: 9999px;
          background: rgba(74, 35, 64, 0.22);
          border: none;
          padding: 0;
          cursor: pointer;
          transition: background-color 0.3s ease;
          flex-shrink: 0;
        }

        .gdt-switch-on {
          background: #B8913A;
        }

        .gdt-switch-knob {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #FBF6EC;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
          transition: transform 0.3s ease;
        }

        .gdt-switch-on .gdt-switch-knob {
          transform: translateX(18px);
        }

        .gdt-sleep-group {
          display: flex;
          align-items: center;
          gap: 5px;
          flex-wrap: wrap;
        }

        .gdt-sleep-label {
          font-size: 0.78rem;
          font-weight: 700;
          color: rgba(74, 35, 64, 0.75);
          margin-right: 2px;
        }

        .gdt-sleep-btn {
          border: 1px solid rgba(74, 35, 64, 0.18);
          background: #FFFFFF;
          color: #4A2340;
          font-family: 'Nunito', sans-serif;
          font-size: 0.74rem;
          font-weight: 700;
          padding: 4px 9px;
          border-radius: 9999px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .gdt-sleep-btn:hover {
          border-color: #B8913A;
        }

        .gdt-sleep-btn-active {
          background: #4A2340;
          color: #FBF6EC;
          border-color: #4A2340;
        }

        .gdt-notice {
          margin-top: 8px;
          font-size: 0.78rem;
          font-weight: 700;
          text-align: center;
          color: #B8913A;
          background: rgba(184, 145, 58, 0.12);
          padding: 5px 10px;
          border-radius: 10px;
        }

        /* Footer */
        .gdt-footer {
          text-align: center;
          max-width: 640px;
          margin: 48px auto 0;
          padding-top: 28px;
          border-top: 1px solid rgba(232, 201, 122, 0.22);
        }

        .gdt-footer-quote {
          font-family: 'Playfair Display', Georgia, serif;
          font-style: italic;
          font-size: 1.12rem;
          line-height: 1.55;
          color: #E8C97A;
          margin: 0 0 20px;
        }

        .gdt-footer-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          text-decoration: none;
          color: #FBF6EC;
          border: 1.5px solid rgba(232, 201, 122, 0.55);
          background: rgba(184, 145, 58, 0.14);
          padding: 11px 22px;
          border-radius: 9999px;
          font-size: 0.92rem;
          font-weight: 700;
          transition: background-color 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
          margin-bottom: 20px;
        }

        .gdt-footer-btn:hover {
          background: rgba(184, 145, 58, 0.28);
          border-color: #E8C97A;
          transform: translateY(-2px);
        }

        .gdt-footer-note {
          font-size: 0.8rem;
          line-height: 1.5;
          color: rgba(251, 246, 236, 0.62);
          margin: 0;
        }

        @media (min-width: 640px) {
          .gdt-celebration {
            flex-direction: row;
            text-align: left;
            padding: 22px 26px;
          }
        }

        /* Desktop layout: player side-by-side sticky */
        @media (min-width: 900px) {
          .gdt-root {
            padding-bottom: 64px;
          }

          .gdt-container {
            padding: 40px 28px 60px;
          }

          .gdt-layout {
            grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
            gap: 32px;
            align-items: start;
          }

          .gdt-player-col {
            position: sticky;
            top: 28px;
            order: 2;
            padding: 0;
            background: none;
          }

          .gdt-player {
            padding: 24px;
            box-shadow: 0 22px 54px rgba(7, 6, 18, 0.52), 0 0 36px rgba(184, 145, 58, 0.16);
          }

          .gdt-player-now {
            flex-direction: column;
            text-align: center;
            gap: 14px;
            margin-bottom: 18px;
          }

          .gdt-player-art {
            width: 100%;
            max-width: 280px;
            height: auto;
            aspect-ratio: 16 / 10;
            border-radius: 18px;
            box-shadow: 0 12px 28px rgba(74, 35, 64, 0.18);
          }

          .gdt-player-title {
            font-size: 1.45rem;
            white-space: normal;
          }

          .gdt-player-lesson {
            display: block;
          }

          .gdt-controls {
            gap: 22px;
            margin: 16px 0 18px;
          }

          .gdt-btn-skip {
            width: 52px;
            height: 52px;
          }

          .gdt-btn-play {
            width: 72px;
            height: 72px;
          }

          .gdt-options {
            flex-direction: column;
            align-items: stretch;
            gap: 14px;
            padding-top: 16px;
          }

          .gdt-toggle-label {
            justify-content: space-between;
            font-size: 0.9rem;
          }

          .gdt-sleep-group {
            justify-content: space-between;
          }

          .gdt-sleep-label {
            width: 100%;
            margin-bottom: 4px;
            font-size: 0.84rem;
          }

          .gdt-sleep-btn {
            flex: 1;
            text-align: center;
            padding: 7px 8px;
            font-size: 0.8rem;
          }
        }
      `}</style>

      <div className="gdt-root">
        {/* Twinkling stars background */}
        <div className="gdt-stars" aria-hidden="true">
          {STARS.map((star, idx) => (
            <span
              key={idx}
              className="gdt-star"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>

        <audio ref={audioRef} preload="none" />

        <div className="gdt-container">
          {/* Header */}
          <header className="gdt-header">
            <div className="gdt-cover-wrap">
              <img
                src="/images/guardian-audiolibro/portada-con-titulo.jpg"
                alt="El Pequeño Guardián del Tesoro · Cuentos para dormir"
                className="gdt-cover-img"
                loading="lazy"
              />
            </div>

            <div className="gdt-eyebrow">CUENTOS PARA DORMIR</div>

            <h1 className="gdt-title">
              El Pequeño Guardián <span className="gdt-title-italic">del Tesoro</span>
            </h1>

            <p className="gdt-welcome">
              &ldquo;Hola, cariño. Apaga la luz, acomódate en la almohada y elige un cuento. Esta noche
              viajamos al Valle del Tesoro.&rdquo;
            </p>

            {/* Counter + Resume button */}
            <div className="gdt-status-bar">
              <div className="gdt-counter-pill" aria-live="polite">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#E8C97A" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span>Has escuchado {completedIds.length} de 10 cuentos</span>
              </div>

              {resumePrompt && (
                <button
                  type="button"
                  onClick={handleResumeSaved}
                  className="gdt-resume-btn"
                  aria-label={`Seguir donde quedamos: cuento ${STORIES[resumePrompt.index].numberLabel}, ${STORIES[resumePrompt.index].title}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.14v14l11-7-11-7z" />
                  </svg>
                  <span>
                    Seguir donde quedamos ({STORIES[resumePrompt.index].numberLabel} · {formatTime(resumePrompt.time)})
                  </span>
                </button>
              )}
            </div>
          </header>

          {/* Celebration card when all 10 stories completed */}
          {allCompleted && (
            <section className="gdt-celebration" aria-label="Felicitación por completar los 10 cuentos">
              <img
                src="/images/guardian-audiolibro/portada-cuadrada.jpg"
                alt="El Pequeño Guardián del Tesoro"
                className="gdt-celebration-img"
                loading="lazy"
              />
              <div>
                <div className="gdt-celebration-badge">★ 10 DE 10 CUENTOS COMPLETADOS ★</div>
                <h2 className="gdt-celebration-title">
                  ¡Eres un Pequeño Guardián del Tesoro, cariño!
                </h2>
                <p className="gdt-celebration-text">
                  Has recorrido todo el Valle del Tesoro. Puedes volver a escuchar tus cuentos favoritos
                  cada noche antes de dormir.
                </p>
              </div>
            </section>
          )}

          {/* Main layout: list + player */}
          <div className="gdt-layout">
            {/* Story list */}
            <section className="gdt-list-section" aria-label="Lista de cuentos">
              <div className="gdt-list-heading">
                <span>Los 10 cuentos del Valle</span>
                <span className="gdt-list-count">{completedIds.length}/10 escuchados</span>
              </div>

              <div className="gdt-list">
                {STORIES.map((story, idx) => {
                  const isActive = idx === currentIndex;
                  const isCompleted = completedIds.includes(story.id);
                  return (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => handleCardClick(idx)}
                      className={`gdt-card ${isActive ? 'gdt-card-active' : ''}`}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={`Cuento ${story.numberLabel}: ${story.title}, duración ${story.duration}${isCompleted ? ', ya escuchado' : ''}`}
                    >
                      <div className="gdt-card-thumb-wrap">
                        <img
                          src={story.image}
                          alt={story.title}
                          className="gdt-card-thumb"
                          loading="lazy"
                        />
                        <span className="gdt-card-num">{story.numberLabel}</span>
                        {isCompleted && (
                          <span className="gdt-card-done-star" title="Cuento escuchado" aria-hidden="true">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                          </span>
                        )}
                      </div>

                      <div className="gdt-card-body">
                        <div className="gdt-card-top">
                          <h2 className="gdt-card-title">{story.title}</h2>
                          <span className="gdt-card-duration">{story.duration}</span>
                        </div>
                        <p className="gdt-card-lesson">{story.lesson}</p>
                      </div>

                      <div className="gdt-card-status" aria-hidden="true">
                        {isActive ? (
                          <div className={`gdt-waves ${!isPlaying ? 'gdt-waves-paused' : ''}`}>
                            <span className="gdt-wave-bar" />
                            <span className="gdt-wave-bar" />
                            <span className="gdt-wave-bar" />
                          </div>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5.14v14l11-7-11-7z" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Main Player */}
            <aside className="gdt-player-col" aria-label="Reproductor de cuentos">
              <div className="gdt-player">
                <div className="gdt-player-now">
                  <img
                    src={currentStory.image}
                    alt={currentStory.title}
                    className="gdt-player-art"
                    loading="lazy"
                  />
                  <div className="gdt-player-meta">
                    <p className="gdt-player-kicker">Cuento {currentStory.numberLabel} de 10</p>
                    <h2 className="gdt-player-title">{currentStory.title}</h2>
                    <p className="gdt-player-lesson">{currentStory.lesson}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="gdt-progress-wrap">
                  <div
                    ref={progressBarRef}
                    className="gdt-progress-track"
                    role="slider"
                    aria-label="Progreso del cuento"
                    aria-valuemin={0}
                    aria-valuemax={Math.floor(duration || 0)}
                    aria-valuenow={Math.floor(currentTime)}
                    aria-valuetext={`${formatTime(currentTime)} de ${duration > 0 ? formatTime(duration) : currentStory.duration}`}
                    tabIndex={0}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onKeyDown={handleProgressKeyDown}
                  >
                    <div className="gdt-progress-rail">
                      <div
                        className="gdt-progress-fill"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div
                      className="gdt-progress-thumb"
                      style={{ left: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="gdt-times">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration > 0 ? formatTime(duration) : currentStory.duration}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="gdt-controls">
                  <button
                    type="button"
                    className="gdt-btn-skip"
                    onClick={handlePrev}
                    aria-label="Cuento anterior"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    className="gdt-btn-play"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pausar cuento' : 'Reproducir cuento'}
                  >
                    {isPlaying ? (
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                      </svg>
                    ) : (
                      <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        style={{ marginLeft: '3px' }}
                        aria-hidden="true"
                      >
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    className="gdt-btn-skip"
                    onClick={handleNext}
                    aria-label="Cuento siguiente"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                  </button>
                </div>

                {/* Options: Autoplay + Sleep timer */}
                <div className="gdt-options">
                  <label className="gdt-toggle-label">
                    <span>Reproducir todos seguidos</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoplay}
                      aria-label="Reproducir todos seguidos"
                      onClick={() => {
                        clearAutoplayTimer();
                        setAutoplay((prev) => !prev);
                      }}
                      className={`gdt-switch ${autoplay ? 'gdt-switch-on' : ''}`}
                    >
                      <span className="gdt-switch-knob" />
                    </button>
                  </label>

                  <div className="gdt-sleep-group" role="group" aria-label="Temporizador para dormir">
                    <span className="gdt-sleep-label">
                      Temporizador{sleepRemaining !== null && sleepRemaining > 0 ? ` (${formatTime(sleepRemaining)})` : ''}:
                    </span>
                    {([0, 15, 30, 45] as SleepMinutes[]).map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => selectSleepTimer(mins)}
                        aria-pressed={sleepOption === mins}
                        aria-label={mins === 0 ? 'Apagar temporizador para dormir' : `Temporizador de ${mins} minutos`}
                        className={`gdt-sleep-btn ${sleepOption === mins ? 'gdt-sleep-btn-active' : ''}`}
                      >
                        {mins === 0 ? 'Apagado' : `${mins} min`}
                      </button>
                    ))}
                  </div>
                </div>

                {nextCountdown !== null && (
                  <div className="gdt-notice" role="status" aria-live="polite">
                    Siguiente cuento en {nextCountdown} s…
                  </div>
                )}

                {isFadingOut && (
                  <div className="gdt-notice" role="status" aria-live="polite">
                    Bajando el volumen suavemente para dormir…
                  </div>
                )}
              </div>
            </aside>
          </div>

          {/* Footer */}
          <footer className="gdt-footer">
            <p className="gdt-footer-quote">
              &ldquo;Las fortunas no se heredan, cariño. Se heredan las costumbres.&rdquo; — Vivienne
            </p>
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gdt-footer-btn"
              aria-label="Jugar las misiones en la app (se abre en una nueva pestaña)"
            >
              Jugar las misiones en la app
            </a>
            <p className="gdt-footer-note">
              Para niños de 6 a 12 años · Este contenido es solo para compradores; por favor no
              compartas el enlace.
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}
