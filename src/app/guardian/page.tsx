'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { registerInGuardianWaitlistClient } from '@/lib/guardian-waitlist-client';

const MISSIONS_GALLERY = [
  { num: '01', title: '¿De dónde salió el dinero?', image: '/images/guardian/mision-01-trueque.jpg' },
  { num: '02', title: 'Lo que necesito y lo que quiero', image: '/images/guardian/mision-02-cajas.jpg' },
  { num: '03', title: 'Los tres frascos mágicos', image: '/images/guardian/mision-03-frascos.jpg' },
  { num: '04', title: 'La paciencia es un superpoder', image: '/images/guardian/mision-04-reloj.jpg' },
  { num: '05', title: 'El dinero se gana ayudando', image: '/images/guardian/mision-05-negocio.jpg' },
  { num: '06', title: 'El jardín del dinero', image: '/images/guardian/mision-06-jardin.jpg' },
  { num: '07', title: 'Detective de precios', image: '/images/guardian/mision-07-detective.jpg' },
  { num: '08', title: 'Lo prestado no es tuyo', image: '/images/guardian/mision-08-puente.jpg' },
  { num: '09', title: 'El Pacto de la Mesa', image: '/images/guardian/mision-09-pacto.jpg' },
  { num: '10', title: 'La Clase del Maestro', image: '/images/guardian/mision-10-maestro.jpg' },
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
        'Debes marcar la casilla aceptando el correo de confirmación y el uso de tus datos para comunicaciones y publicidad.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await registerInGuardianWaitlistClient({
        name: cleanName,
        email: cleanEmail,
        childAgeRange,
        source: 'wearethesilent.com/guardian',
        consentAccepted: true,
        marketingConsentAccepted: true,
      });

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
      {/* Minimal Header */}
      <header className="w-full px-6 md:px-12 py-4 border-b border-[#D8CBB8]/80 flex items-center justify-between bg-[#F7F1E6]/95 sticky top-0 z-30 backdrop-blur-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#5C4A3E] hover:text-[#6B1F2A] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Vivienne Wolski</span>
        </Link>

        <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A]">
          Audiolibro + PDF · 6 a 12 años
        </span>
      </header>

      <main className="flex-1 w-full">
        {/* HERO + WAITLIST FORM (CLEAN & DIRECT) */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Title + Form */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6B1F2A]/10 border border-[#6B1F2A]/25 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.22em]">
                <Sparkles className="w-3 h-3" />
                <span>Audiolibro + Libro PDF · Lista de Espera</span>
              </div>

              <div className="space-y-2.5">
                <h1 className="font-headline text-4xl sm:text-5xl leading-[1.06] tracking-tight text-[#2B1D14]">
                  El Pequeño Guardián{' '}
                  <span className="italic font-normal text-[#6B1F2A]">del Tesoro.</span>
                </h1>
                <p className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed">
                  <strong>Audiolibro de cuentos para dormir + Guía PDF ilustrada</strong> con 10 misiones semanales para que tus hijos aprendan, practiquen y enseñen sobre el dinero.
                </p>
              </div>

              <p className="font-serif italic text-sm sm:text-base text-[#6B1F2A]">
                &ldquo;Las fortunas no se heredan, cariño. Se heredan las costumbres.&rdquo; — Vivienne
              </p>

              {/* WAITLIST FORM */}
              <div
                id="formulario-guardian"
                className="p-5 sm:p-6 rounded-2xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-[0_18px_45px_rgba(43,29,20,0.08)]"
              >
                {submittedUser ? (
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-[#6B1F2A] font-mono text-xs uppercase tracking-[0.18em]">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Lugar reservado</span>
                    </div>
                    <h2 className="font-headline text-2xl text-[#2B1D14]">
                      Gracias, <span className="italic text-[#6B1F2A]">{submittedUser.name}</span>.
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                      Registramos <strong>{submittedUser.email}</strong>. Te avisaremos apenas abramos el lanzamiento del libro.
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
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre *"
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Tu correo electrónico *"
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-sm text-[#2B1D14] placeholder-[#9C8F85] focus:outline-none"
                      />
                    </div>

                    <select
                      value={childAgeRange}
                      onChange={(e) => setChildAgeRange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] focus:border-[#6B1F2A] text-xs sm:text-sm text-[#2B1D14] focus:outline-none"
                    >
                      <option value="6 a 8 años">Edad: 6 a 8 años</option>
                      <option value="9 a 12 años">Edad: 9 a 12 años</option>
                      <option value="6 a 12 años">Varios hijos / Familia</option>
                      <option value="Para regalar">Para regalar</option>
                    </select>

                    {/* Mandatory Consent Checkbox */}
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => {
                          setConsentAccepted(e.target.checked);
                          if (e.target.checked) setErrorMsg('');
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#6B1F2A] rounded cursor-pointer shrink-0"
                      />
                      <span className="text-[11.5px] text-[#2B1D14] leading-snug">
                        Acepto recibir el correo de confirmación y autorizo el uso de mis datos para avisos, novedades y publicidad del equipo de Vivienne.{' '}
                        <button
                          type="button"
                          onClick={() => setShowConsentModal(true)}
                          className="text-[#6B1F2A] underline underline-offset-2 cursor-pointer"
                        >
                          Ver detalle
                        </button>
                      </span>
                    </label>

                    {errorMsg && (
                      <p className="text-xs text-[#6B1F2A] bg-[#6B1F2A]/10 px-3 py-2 rounded-lg">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] disabled:opacity-60 text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <span>{isSubmitting ? 'Guardando...' : 'Unirme a la Lista de Espera'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right: Hero Illustration + Sample Storybook Audio Player */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-3xl overflow-hidden border-2 border-[#B08D57] shadow-[0_24px_60px_rgba(43,29,20,0.14)] bg-[#FAF5EC]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/images/guardian/hero-cofre.jpg"
                    alt="El Pequeño Guardián del Tesoro · Audiolibro y PDF"
                    fill
                    priority
                    sizes="(max-width: 1024px) 95vw, 520px"
                    className="object-cover"
                  />
                </div>

                {/* Audio Muestra del Audiolibro */}
                <div className="p-5 bg-[#2B1D14] text-[#F7F1E6] space-y-3 border-t border-[#B08D57]/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E6D5B8]">
                      <Headphones className="w-3.5 h-3.5 text-[#B08D57]" />
                      <span>Escucha una muestra del Audiolibro</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#B08D57]">
                      <Volume2 className="w-3 h-3" />
                      <span>1:20</span>
                    </span>
                  </div>

                  <div>
                    <p className="font-headline text-lg text-[#F7F1E6] leading-snug">
                      Capítulo 1 · El mercado sin monedas
                    </p>
                    <p className="text-[11px] font-serif italic text-[#E6D5B8]">
                      &ldquo;Hola cariño, acomódate en tu almohada. Esta noche abrimos el libro dorado...&rdquo;
                    </p>
                  </div>

                  <audio
                    controls
                    preload="metadata"
                    src="/audio/guardian-cap01-ejemplo.mp3"
                    className="w-full h-10"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOS 3 GRADOS (VISUAL & ULTRA-CONCISE) */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#FAF5EC] py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8 text-center">
            <div className="space-y-2">
              <h2 className="font-headline text-3xl text-[#2B1D14]">Los 3 Grados del Guardián</h2>
              <p className="text-xs sm:text-sm text-[#5C4A3E]">
                Aprender · Practicar · Enseñar. El grado de Maestro se gana enseñando.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#B08D57]/60 shadow-sm max-w-2xl mx-auto">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/guardian/insignias-3-grados.jpg"
                  alt="Llave de bronce, Escudo de plata y Corona de oro"
                  fill
                  sizes="(max-width: 768px) 95vw, 672px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left">
              <div className="p-4 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B1F2A]">
                  Misiones 1 a 4 · Llave de Bronce
                </span>
                <h3 className="font-headline text-lg text-[#2B1D14] mt-0.5">Aprendiz del Tesoro</h3>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F1E6] border border-[#D8CBB8]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B1F2A]">
                  Misiones 5 a 8 · Escudo de Plata
                </span>
                <h3 className="font-headline text-lg text-[#2B1D14] mt-0.5">Guardián del Tesoro</h3>
              </div>
              <div className="p-4 rounded-xl bg-[#2B1D14] text-[#F7F1E6] border border-[#B08D57]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6D5B8]">
                  Misiones 9 y 10 · Corona de Oro
                </span>
                <h3 className="font-headline text-lg mt-0.5">Maestro del Tesoro</h3>
              </div>
            </div>
          </div>
        </section>

        {/* GALERÍA VISUAL DE LAS 10 MISIONES (SOLO ILUSTRACIÓN + TÍTULO) */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#F7F1E6] py-12 sm:py-16">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="text-center space-y-1.5">
              <h2 className="font-headline text-3xl text-[#2B1D14]">Las 10 Misiones Semanales</h2>
              <p className="text-xs sm:text-sm text-[#5C4A3E]">
                15 a 20 minutos por semana · Un cuento, un juego en casa y un reto.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {MISSIONS_GALLERY.map((m) => (
                <div
                  key={m.num}
                  className="rounded-xl overflow-hidden bg-[#FAF5EC] border border-[#D8CBB8] flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#EFE6D5]">
                    <Image
                      src={m.image}
                      alt={`Misión ${m.num}: ${m.title}`}
                      fill
                      sizes="(max-width: 640px) 48vw, 220px"
                      className="object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#2B1D14]/90 text-[#F7F1E6] text-[9px] font-mono">
                      {m.num}
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-headline text-sm leading-snug text-[#2B1D14]">
                      {m.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* QUÉ INCLUYE + ÁRBOL DEL TESORO + CTA FINAL */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#FAF5EC] py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6 rounded-2xl overflow-hidden border border-[#B08D57]/70 shadow-sm">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/guardian/arbol-tesoro.jpg"
                  alt="El Árbol del Tesoro Familiar"
                  fill
                  sizes="(max-width: 768px) 95vw, 440px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-6 space-y-4">
              <h2 className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
                Qué incluye: Audiolibro + Libro PDF
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-[#5C4A3E]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                  <span><strong>Audiolibro completo</strong> con los 10 cuentos narrados por Vivienne</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                  <span><strong>Guía PDF ilustrada</strong> con los 10 juegos familiares, tablero y etiquetas</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                  <span><strong>Diploma de Maestro</strong> y Árbol del Tesoro imprimible</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] transition shadow-md cursor-pointer"
              >
                <span>Reservar mi lugar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full px-6 md:px-12 py-5 border-t border-[#D8CBB8]/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8A7665]">
        <Link href="/" className="hover:text-[#2B1D14] transition">
          ← Vivienne Wolski
        </Link>
        <span>© {new Date().getFullYear()} Vivienne Wolski · El Pequeño Guardián del Tesoro</span>
      </footer>

      {/* Consent Modal */}
      {showConsentModal && (
        <div
          onClick={() => setShowConsentModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E140E]/65 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl bg-[#FAF5EC] border border-[#B08D57] p-6 shadow-2xl space-y-4 text-[#2B1D14]"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A]">
                <ShieldCheck className="w-4 h-4" />
                <span>Autorización de Datos y Publicidad</span>
              </div>
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="p-1 text-[#8A7665] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
              Al aceptar autorizas al equipo de <strong>Vivienne Wolski</strong> a guardar tu nombre y correo para enviarte el <strong>correo de confirmación</strong>, el aviso de lanzamiento de <em>El Pequeño Guardián del Tesoro</em> y comunicaciones comerciales o publicitarias de nuestros libros y programas. Puedes darte de baja en cualquier momento respondiendo <strong>BAJA</strong>.
            </p>

            <button
              type="button"
              onClick={() => {
                setConsentAccepted(true);
                setErrorMsg('');
                setShowConsentModal(false);
              }}
              className="w-full py-3 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.18em] cursor-pointer"
            >
              Confirmar y aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
