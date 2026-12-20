'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Sparkles,
  TreePine,
  Users,
  X,
} from 'lucide-react';
import { registerInGuardianWaitlistClient } from '@/lib/guardian-waitlist-client';

interface MissionCard {
  num: string;
  title: string;
  grade: 'Aprendiz del Tesoro' | 'Guardián del Tesoro' | 'Maestro del Tesoro';
  gameName: string;
  idea: string;
  image: string;
}

const MISSIONS_PREVIEW: MissionCard[] = [
  {
    num: '01',
    title: '¿De dónde salió el dinero?',
    grade: 'Aprendiz del Tesoro',
    gameName: 'El Mercado del Trueque',
    idea: 'El dinero es un acuerdo que inventamos para intercambiar cosas y trabajo con facilidad.',
    image: '/images/guardian/mision-01-trueque.jpg',
  },
  {
    num: '02',
    title: 'Lo que necesito y lo que quiero',
    grade: 'Aprendiz del Tesoro',
    gameName: 'La Carrera de las Dos Cajas',
    idea: 'Distinguir con calma entre lo que te ayuda a vivir bien y lo que puede esperar.',
    image: '/images/guardian/mision-02-cajas.jpg',
  },
  {
    num: '03',
    title: 'Los tres frascos mágicos',
    grade: 'Aprendiz del Tesoro',
    gameName: 'Los Frascos Mágicos (5 · 4 · 1)',
    idea: 'Repartir cada moneda antes de usarla en GASTAR, AHORRAR y COMPARTIR.',
    image: '/images/guardian/mision-03-frascos.jpg',
  },
  {
    num: '04',
    title: 'La paciencia es un superpoder',
    grade: 'Aprendiz del Tesoro',
    gameName: 'El Reloj de la Espera',
    idea: 'Esperar tres días antes de comprar descubre si de verdad lo quieres.',
    image: '/images/guardian/mision-04-reloj.jpg',
  },
  {
    num: '05',
    title: 'El dinero se gana ayudando',
    grade: 'Guardián del Tesoro',
    gameName: 'Mi Primer Negocio',
    idea: 'El dinero llega cuando resuelves un problema o ayudas a otros con lo que haces bien.',
    image: '/images/guardian/mision-05-negocio.jpg',
  },
  {
    num: '06',
    title: 'El jardín del dinero',
    grade: 'Guardián del Tesoro',
    gameName: 'El Jardín de Frijoles',
    idea: 'El dinero ahorrado con paciencia crece como una semilla, y lo que crece vuelve a crecer.',
    image: '/images/guardian/mision-06-jardin.jpg',
  },
  {
    num: '07',
    title: 'Detective de precios',
    grade: 'Guardián del Tesoro',
    gameName: 'Detective de Precios',
    idea: 'Mirar, comparar y preguntar antes de comprar para cuidar cada moneda.',
    image: '/images/guardian/mision-07-detective.jpg',
  },
  {
    num: '08',
    title: 'Lo prestado no es tuyo',
    grade: 'Guardián del Tesoro',
    gameName: 'El Puente de los Préstamos',
    idea: 'Entender qué es una deuda y por qué pedir prestado es gastar hoy el dinero de mañana.',
    image: '/images/guardian/mision-08-puente.jpg',
  },
  {
    num: '09',
    title: 'El Pacto de la Mesa',
    grade: 'Maestro del Tesoro',
    gameName: 'Yo Dirijo la Mesa',
    idea: 'Hablar de dinero en familia sin miedo, escribir metas juntos y compartir.',
    image: '/images/guardian/mision-09-pacto.jpg',
  },
  {
    num: '10',
    title: 'La Clase del Maestro',
    grade: 'Maestro del Tesoro',
    gameName: 'Preparo mi Clase',
    idea: 'El último grado se gana enseñando una misión completa a alguien más.',
    image: '/images/guardian/mision-10-maestro.jpg',
  },
];

const PRINTABLES_LIST = [
  'Tablero de insignias de las 10 misiones',
  'Etiquetas ilustradas para los 3 Frascos Mágicos (GASTAR · AHORRAR · COMPARTIR)',
  'Tarjetas recortables de La Carrera de las Dos Cajas',
  'Hoja del Jardín de Frijoles (10 años de interés compuesto)',
  'Hoja del Pacto de la Mesa familiar y Lista de Espera de 3 días',
  'Diploma imprimible de Maestro del Tesoro y Árbol del Tesoro Familiar',
];

const LOCAL_GUARDIAN_KEY = 'guardian_tesoro_waitlist_user_v1';

export default function GuardianWaitlistPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [childAgeRange, setChildAgeRange] = useState('6 a 12 años');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedUser, setSubmittedUser] = useState<{ name: string; email: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_GUARDIAN_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.name && parsed?.email) {
          setSubmittedUser(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setErrorMsg('Por favor ingresa tu nombre.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!consentAccepted) {
      setErrorMsg(
        'Debes marcar la casilla aceptando recibir el correo de confirmación y el uso de tus datos para comunicaciones y publicidad del equipo de Vivienne.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Guardar directamente en la colección separada guardian_tesoro_waitlist de Firestore
      await registerInGuardianWaitlistClient({
        name: cleanName,
        email: cleanEmail,
        childAgeRange,
        source: 'wearethesilent.com/guardian',
        consentAccepted: true,
        marketingConsentAccepted: true,
      });

      // 2. Respaldo por endpoint del servidor
      await fetch('/api/guardian-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          childAgeRange,
          source: 'wearethesilent.com/guardian',
          consentAccepted: true,
          marketingConsentAccepted: true,
        }),
      }).catch(() => {});

      const userObj = { name: cleanName, email: cleanEmail };
      setSubmittedUser(userObj);
      try {
        localStorage.setItem(LOCAL_GUARDIAN_KEY, JSON.stringify(userObj));
      } catch {
        // ignore
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById('formulario-guardian');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] flex flex-col justify-between font-body selection:bg-[#6B1F2A] selection:text-[#F7F1E6]">
      {/* Top Bar */}
      <header className="w-full px-6 md:px-12 py-5 border-b border-[#D8CBB8]/80 flex items-center justify-between bg-[#F7F1E6]/95 sticky top-0 z-30 backdrop-blur-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#5C4A3E] hover:text-[#6B1F2A] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Vivienne Wolski</span>
        </Link>

        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A]">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Libro Familiar Ilustrado · 6 a 12 años</span>
        </div>

        <button
          type="button"
          onClick={scrollToForm}
          className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold hover:underline hidden sm:inline-block cursor-pointer"
        >
          Unirme a la lista →
        </button>
      </header>

      <main className="flex-1 w-full">
        {/* HERO SECTION + WAITLIST FORM */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Title, Quote, Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6B1F2A]/10 border border-[#6B1F2A]/25 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.24em]">
                <Sparkles className="w-3 h-3" />
                <span>Lista de Espera Oficial · Próximo Lanzamiento</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-headline text-4xl sm:text-5xl lg:text-[3.45rem] leading-[1.06] tracking-tight text-[#2B1D14]">
                  El Pequeño Guardián{' '}
                  <span className="italic font-normal text-[#6B1F2A]">del Tesoro.</span>
                </h1>
                <p className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed max-w-2xl">
                  La guía ilustrada de Vivienne para mamá y papá: no busca solo que tu hijo aprenda sobre dinero, sino que al final sea capaz de enseñarlo. <strong>10 misiones semanales</strong> con cuentos, juegos en casa y hojas imprimibles para niños de <strong>6 a 12 años</strong>.
                </p>
              </div>

              <blockquote className="border-l-3 border-[#6B1F2A] pl-4 py-1.5 bg-[#FAF5EC]/80 rounded-r-xl">
                <p className="font-serif italic text-base sm:text-lg text-[#2B1D14]">
                  &ldquo;Las fortunas no se heredan, cariño. Se heredan las costumbres.&rdquo;
                </p>
                <footer className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A] mt-1">
                  — Vivienne Wolski
                </footer>
              </blockquote>

              {/* WAITLIST FORM CARD */}
              <div
                id="formulario-guardian"
                className="p-6 sm:p-8 rounded-2xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-[0_20px_50px_rgba(43,29,20,0.08)]"
              >
                {submittedUser ? (
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 text-[#6B1F2A] font-mono text-xs uppercase tracking-[0.2em]">
                      <CheckCircle2 className="w-5 h-5 text-[#6B1F2A]" />
                      <span>¡Lugar reservado en la lista de espera!</span>
                    </div>
                    <h2 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                      Gracias, <span className="italic text-[#6B1F2A]">{submittedUser.name}</span>.
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                      Hemos registrado tu correo <strong>{submittedUser.email}</strong> en la lista prioritaria de <strong>El Pequeño Guardián del Tesoro</strong>. Muy pronto recibirás nuestro correo de confirmación y serás de las primeras familias en tener acceso cuando abramos el libro.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedUser(null);
                        setName('');
                        setEmail('');
                        setConsentAccepted(false);
                        try {
                          localStorage.removeItem(LOCAL_GUARDIAN_KEY);
                        } catch {
                          // ignore
                        }
                      }}
                      className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8A7665] hover:text-[#2B1D14] underline underline-offset-4 cursor-pointer"
                    >
                      Registrar otro correo
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A] font-semibold">
                        Acceso Anticipado para Familias
                      </span>
                      <h2 className="font-headline text-xl sm:text-2xl text-[#2B1D14]">
                        Anota tu nombre y correo para avisarte apenas salga el libro
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <div>
                        <label
                          htmlFor="gt-name"
                          className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5"
                        >
                          Tu Nombre *
                        </label>
                        <input
                          id="gt-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ej. Laura"
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none transition"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="gt-email"
                          className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5"
                        >
                          Tu Correo Electrónico *
                        </label>
                        <input
                          id="gt-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tucorreo@ejemplo.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="gt-age"
                        className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C4A3E] mb-1.5"
                      >
                        ¿Para qué edad lo estás buscando?
                      </label>
                      <select
                        id="gt-age"
                        value={childAgeRange}
                        onChange={(e) => setChildAgeRange(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-xs sm:text-sm text-[#2B1D14] focus:outline-none transition"
                      >
                        <option value="6 a 8 años">Niños de 6 a 8 años (juegan con ayuda)</option>
                        <option value="9 a 12 años">Niños de 9 a 12 años (leen solos y dirigen)</option>
                        <option value="6 a 12 años">Varios hijos / Toda la familia</option>
                        <option value="Para regalar">Para sobrinos, nietos o regalar</option>
                      </select>
                    </div>

                    {/* Mandatory Consent Checkbox for Confirmation Email + Advertising/Marketing */}
                    <div className="p-3.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8]">
                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => {
                            setConsentAccepted(e.target.checked);
                            if (e.target.checked) setErrorMsg('');
                          }}
                          className="mt-0.5 w-4 h-4 accent-[#6B1F2A] rounded cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-[#2B1D14] leading-relaxed">
                          Estoy de acuerdo en recibir un <strong>correo de confirmación</strong> y autorizo al equipo de Vivienne Wolski a guardar mi nombre y correo para enviarme avisos de lanzamiento, información, promociones y comunicaciones publicitarias.{' '}
                          <button
                            type="button"
                            onClick={() => setShowConsentModal(true)}
                            className="text-[#6B1F2A] font-medium underline underline-offset-4 hover:text-[#2B1D14] cursor-pointer"
                          >
                            Ver detalle de autorización de datos y publicidad
                          </button>
                        </span>
                      </label>
                    </div>

                    {errorMsg && (
                      <p className="text-xs text-[#6B1F2A] font-medium bg-[#6B1F2A]/10 px-3 py-2 rounded-lg">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] disabled:opacity-60 text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition-all duration-300 flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <span>
                        {isSubmitting
                          ? 'Guardando tu lugar...'
                          : 'Unirme a la Lista de Espera'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column: Hero Watercolor Illustration + 3 Stages */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl overflow-hidden border-2 border-[#B08D57] shadow-[0_24px_60px_rgba(43,29,20,0.14)] bg-[#FAF5EC]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/images/guardian/hero-cofre.jpg"
                    alt="El Pequeño Guardián del Tesoro · Vivienne Wolski"
                    fill
                    priority
                    sizes="(max-width: 1024px) 95vw, 480px"
                    className="object-cover"
                  />
                </div>
                <div className="p-5 sm:p-6 bg-[#2B1D14] text-[#F7F1E6] space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#E6D5B8]">
                    El camino en 3 etapas · 15 a 20 min por semana
                  </span>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                      <span className="block font-headline text-lg text-[#E6D5B8]">1. Aprender</span>
                      <span className="text-[10px] text-[#D8CBB8]">Cuentos y juegos</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                      <span className="block font-headline text-lg text-[#E6D5B8]">2. Practicar</span>
                      <span className="text-[10px] text-[#D8CBB8]">Dinero real en casa</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                      <span className="block font-headline text-lg text-[#E6D5B8]">3. Enseñar</span>
                      <span className="text-[10px] text-[#D8CBB8]">Pasar la lección</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF5EC] border border-[#D8CBB8] space-y-2">
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A] font-semibold">
                  Una regla para los adultos
                </p>
                <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                  No hay respuestas tontas ni regaños. El dinero se habla con calma; si en casa se habla con miedo, los hijos aprenden el miedo. Solo necesitan tres frascos de vidrio, monedas reales, papel y lápices de colores.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* LOS 3 GRADOS DEL GUARDIÁN (WITH BADGES ILLUSTRATION) */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#FAF5EC] py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.26em] text-[#6B1F2A]">
                <Award className="w-3.5 h-3.5" />
                <span>Sistema de Insignias</span>
              </div>
              <h2 className="font-headline text-3xl sm:text-4xl text-[#2B1D14]">
                Los 3 Grados del Guardián
              </h2>
              <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                Cada niño empieza como Aprendiz y sube de grado al cumplir misiones y responder con sus propias palabras en la mesa. <strong>El grado de Maestro no se da: se gana enseñando.</strong>
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden border border-[#B08D57]/70 shadow-md bg-[#F7F1E6] max-w-3xl mx-auto">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/guardian/insignias-3-grados.jpg"
                  alt="Insignias: Llave de bronce, Escudo de plata y Corona de oro"
                  fill
                  sizes="(max-width: 768px) 95vw, 768px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold">
                  Misiones 1 a 4 · Llave de Bronce
                </span>
                <h3 className="font-headline text-2xl text-[#2B1D14]">Aprendiz del Tesoro</h3>
                <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                  Sabe qué es el dinero, distingue lo que necesita de lo que quiere, practica la espera y usa sus tres frascos mágicos (5 · 4 · 1).
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold">
                  Misiones 5 a 8 · Escudo de Plata
                </span>
                <h3 className="font-headline text-2xl text-[#2B1D14]">Guardián del Tesoro</h3>
                <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                  Gana su propio dinero ayudando, comprende cómo crece sembrándolo, compara precios y entiende por qué lo prestado no es suyo.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57] space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#E6D5B8] font-semibold">
                  Misiones 9 y 10 · Corona de Oro
                </span>
                <h3 className="font-headline text-2xl text-[#F7F1E6]">Maestro del Tesoro</h3>
                <p className="text-xs sm:text-sm text-[#E6D5B8] leading-relaxed">
                  Comparte, dirige el Pacto de la Mesa familiar y enseña una lección completa de 10 minutos a un hermano, primo o abuelo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ILLUSTRATED 10-MISSION STORYBOOK INDEX */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#F7F1E6] py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.26em] text-[#6B1F2A]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>10 Semanas · 10 Cuentos · 10 Juegos en Familia</span>
              </div>
              <h2 className="font-headline text-3xl sm:text-4xl text-[#2B1D14]">
                Las 10 Misiones Ilustradas
              </h2>
              <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                Cada misión incluye un cuento corto de Vivienne, la idea clave, un juego práctico para hacer en casa, un reto semanal y la pregunta para conversar en la mesa.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {MISSIONS_PREVIEW.map((m) => (
                <article
                  key={m.num}
                  className="rounded-2xl overflow-hidden bg-[#FAF5EC] border border-[#D8CBB8] hover:border-[#6B1F2A] transition shadow-xs flex flex-col"
                >
                  <div className="relative aspect-[16/9] w-full bg-[#EFE6D5] border-b border-[#D8CBB8]/60">
                    <Image
                      src={m.image}
                      alt={`Misión ${m.num}: ${m.title}`}
                      fill
                      sizes="(max-width: 768px) 95vw, 540px"
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#2B1D14]/90 text-[#F7F1E6] text-[10px] font-mono uppercase tracking-widest">
                      Misión {m.num}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#F7F1E6]/95 text-[#6B1F2A] text-[9.5px] font-mono uppercase tracking-wider">
                      {m.grade}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h3 className="font-headline text-xl sm:text-2xl text-[#2B1D14]">
                        {m.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                        {m.idea}
                      </p>
                    </div>
                    <p className="pt-2 border-t border-[#D8CBB8]/60 text-[11px] font-mono text-[#6B1F2A]">
                      🎲 Juego familiar: <strong>{m.gameName}</strong>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* EL ÁRBOL DEL TESORO FAMILIAR + MATERIALES IMPRIMIBLES */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#FAF5EC] py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 rounded-3xl overflow-hidden border-2 border-[#B08D57]/70 shadow-md bg-[#F7F1E6]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/images/guardian/arbol-tesoro.jpg"
                    alt="El Árbol del Tesoro Familiar"
                    fill
                    sizes="(max-width: 1024px) 95vw, 520px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A]">
                  <TreePine className="w-4 h-4" />
                  <span>Legado Generacional</span>
                </div>
                <h2 className="font-headline text-3xl text-[#2B1D14]">
                  El Árbol del Tesoro Familiar
                </h2>
                <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                  Al graduarse como <strong>Maestro del Tesoro</strong>, cada niño recibe su diploma y deja su propia regla escrita en el árbol que la familia guarda por años:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-[#2B1D14]">
                  <li>
                    <strong>• Raíces:</strong> las reglas de los abuelos.
                  </li>
                  <li>
                    <strong>• Tronco:</strong> las reglas de mamá y papá.
                  </li>
                  <li>
                    <strong>• Ramas:</strong> las reglas escritas por los hijos graduados.
                  </li>
                  <li>
                    <strong>• Hojas nuevas:</strong> en blanco para hermanos menores, primos y futuros nietos.
                  </li>
                </ul>
              </div>
            </div>

            {/* Printables Included */}
            <div className="p-7 sm:p-9 rounded-3xl bg-[#F7F1E6] border border-[#B08D57]/60 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A]">
                    <Printer className="w-4 h-4" />
                    <span>Incluye Kit de Materiales para Imprimir</span>
                  </div>
                  <h3 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                    Todo listo para imprimir una vez y jugar las 10 semanas
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {PRINTABLES_LIST.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF5EC] border border-[#D8CBB8]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2B1D14]">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition shadow-md cursor-pointer"
                >
                  <span>Anotarme en la Lista de Espera</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 md:px-12 py-6 border-t border-[#D8CBB8]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.22em] text-[#8A7665]">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-[#2B1D14] transition">
            ← Vivienne Wolski
          </Link>
          <span>·</span>
          <Link href="/audios" className="hover:text-[#2B1D14] transition">
            Audios de Vivienne
          </Link>
          <span>·</span>
          <Link href="/comunidad" className="hover:text-[#2B1D14] transition">
            Club Wolski
          </Link>
        </div>
        <span>© {new Date().getFullYear()} Vivienne Wolski · El Pequeño Guardián del Tesoro</span>
      </footer>

      {/* Consent & Advertising Authorization Modal */}
      {showConsentModal && (
        <div
          onClick={() => setShowConsentModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E140E]/65 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-[#FAF5EC] border border-[#B08D57] p-6 sm:p-8 shadow-2xl space-y-4 text-[#2B1D14]"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#6B1F2A]">
                <ShieldCheck className="w-4 h-4" />
                <span>Autorización de Datos y Publicidad</span>
              </div>
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="p-1 text-[#8A7665] hover:text-[#2B1D14] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-headline text-2xl text-[#2B1D14]">
              Consentimiento para Correo de Confirmación y Comunicaciones Comerciales
            </h3>

            <div className="space-y-2.5 text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
              <p>
                Al marcar la casilla de aceptación en la lista de espera de <strong>El Pequeño Guardián del Tesoro</strong>, autorizas expresamente al equipo de <strong>Vivienne Wolski</strong> a:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Almacenar tu nombre y correo electrónico</strong> en nuestra base de datos segura de la lista de espera.
                </li>
                <li>
                  <strong>Enviarte un correo de confirmación</strong> de registro y los avisos de lanzamiento del libro ilustrado.
                </li>
                <li>
                  <strong>Utilizar tus datos para enviarte comunicaciones comerciales, promociones, novedades y publicidad</strong> relacionada con los libros, guías, audios y productos del universo de Vivienne Wolski.
                </li>
              </ul>
              <p className="text-[11px] text-[#8A7665]">
                Podrás solicitar la baja de nuestras comunicaciones en cualquier momento respondiendo con la palabra BAJA en cualquiera de nuestros correos.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setConsentAccepted(true);
                  setErrorMsg('');
                  setShowConsentModal(false);
                }}
                className="flex-1 py-3 px-5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.18em] transition cursor-pointer"
              >
                Confirmar y aceptar
              </button>
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="py-3 px-4 rounded-xl border border-[#D8CBB8] hover:border-[#2B1D14] text-xs font-mono uppercase tracking-wider text-[#5C4A3E] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
