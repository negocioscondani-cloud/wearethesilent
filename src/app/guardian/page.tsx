'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  ShoppingBag,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';

const GUMROAD_GUARDIAN_URL = 'https://viviennewolski.gumroad.com/l/guardian-del-tesoro';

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

export default function GuardianSalesPage() {
  const [showBuyPopup, setShowBuyPopup] = useState(false);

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

        <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A] hidden sm:inline">
          Audiolibro + PDF · 6 a 12 años
        </span>

        <a
          href={GUMROAD_GUARDIAN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold hover:underline"
        >
          Comprar ahora →
        </a>
      </header>

      <main className="flex-1 w-full">
        {/* HERO + SAMPLE AUDIO + DIRECT BUY CTA */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Title + Direct Buy Card */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6B1F2A]/10 border border-[#6B1F2A]/25 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.22em]">
                <Sparkles className="w-3 h-3" />
                <span>Audiolibro + Libro PDF Ilustrado</span>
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

              {/* DIRECT PURCHASE CARD */}
              <div className="p-6 rounded-2xl bg-[#FAF5EC] border border-[#B08D57]/60 shadow-[0_18px_45px_rgba(43,29,20,0.08)] space-y-4">
                <ul className="space-y-2 text-xs sm:text-sm text-[#2B1D14]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                    <span><strong>Audiolibro completo</strong> (10 cuentos narrados por Vivienne)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                    <span><strong>Libro PDF ilustrado</strong> + 10 juegos en casa e imprimibles</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1F2A] shrink-0" />
                    <span><strong>Descarga inmediata</strong> para niños de 6 a 12 años</span>
                  </li>
                </ul>

                <a
                  href={GUMROAD_GUARDIAN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.22em] transition flex items-center justify-center gap-2 shadow-md"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Obtener Audiolibro + PDF Ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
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

                {/* Audio Muestra Oficial (al terminar dispara el Pop-up de compra) */}
                <div className="p-5 bg-[#2B1D14] text-[#F7F1E6] space-y-3 border-t border-[#B08D57]/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E6D5B8]">
                      <Headphones className="w-3.5 h-3.5 text-[#B08D57]" />
                      <span>Escucha el adelanto del Audiolibro</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#B08D57]">
                      <Volume2 className="w-3 h-3" />
                      <span>Muestra Cap. 1</span>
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
                    onEnded={() => setShowBuyPopup(true)}
                    className="w-full h-10"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOS 3 GRADOS */}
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

        {/* GALERÍA VISUAL DE LAS 10 MISIONES */}
        <section className="border-t border-[#D8CBB8]/80 bg-[#F7F1E6] py-12 sm:py-16">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="text-center space-y-1.5">
              <h2 className="font-headline text-3xl text-[#2B1D14]">Las 10 Misiones Semanales</h2>
              <p className="text-xs sm:text-sm text-[#5C4A3E]">
                15 a 20 minutos por semana · Un cuento en audio, un juego en casa y un reto.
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

              <a
                href={GUMROAD_GUARDIAN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] transition shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Comprar Audiolibro + PDF</span>
                <ArrowRight className="w-4 h-4" />
              </a>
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

      {/* POP-UP AUTOMÁTICO AL TERMINAR EL AUDIO DE MUESTRA */}
      {showBuyPopup && (
        <div
          onClick={() => setShowBuyPopup(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E140E]/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-3xl overflow-hidden bg-[#FAF5EC] border-2 border-[#B08D57] shadow-[0_30px_90px_rgba(0,0,0,0.45)] text-[#2B1D14]"
          >
            <div className="relative aspect-[16/9] w-full bg-[#2B1D14]">
              <Image
                src="/images/guardian/hero-cofre.jpg"
                alt="El Pequeño Guardián del Tesoro"
                fill
                sizes="448px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setShowBuyPopup(false)}
                aria-label="Cerrar"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#2B1D14]/85 hover:bg-[#6B1F2A] text-[#F7F1E6] flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7 space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6B1F2A]/10 text-[#6B1F2A] text-[10px] font-mono uppercase tracking-[0.2em]">
                <Sparkles className="w-3 h-3" />
                <span>Audiolibro Completo + Libro PDF</span>
              </div>

              <h3 className="font-headline text-2xl sm:text-3xl leading-tight text-[#2B1D14]">
                ¿Quieres escuchar cómo termina la historia de Lía y Teo?
              </h3>

              <p className="text-xs sm:text-sm text-[#5C4A3E] leading-relaxed">
                Llévate hoy el <strong>Audiolibro completo (10 cuentos para dormir)</strong> junto con la <strong>Guía PDF ilustrada</strong>, juegos familiares, tablero de insignias y el Árbol del Tesoro.
              </p>

              <a
                href={GUMROAD_GUARDIAN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 rounded-xl bg-[#6B1F2A] hover:bg-[#2B1D14] text-[#F7F1E6] font-mono text-xs uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 shadow-lg"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Obtener El Pequeño Guardián</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setShowBuyPopup(false)}
                className="text-[11px] font-mono uppercase tracking-wider text-[#8A7665] hover:text-[#2B1D14] cursor-pointer"
              >
                Seguir viendo la página
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
