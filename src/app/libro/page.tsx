'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FileText,
  Smartphone,
  FileSpreadsheet,
  Headphones,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const GUMROAD_CUADERNO_URL = 'https://viviennewolski.gumroad.com/l/audios-vivienne';

const HOW_IT_WORKS = [
  {
    title: 'Explicación',
    desc: 'La idea, al grano.',
  },
  {
    title: 'Ejemplo',
    desc: 'En la vida real.',
  },
  {
    title: 'Aplicación',
    desc: 'Su propio caso.',
  },
];

const PART_1_CHAPTERS = [
  'Perfil',
  'Fugas',
  'Sistema 25-15-50-10',
  'Deudas',
  'Inversión',
  'Interés compuesto',
  'Lo que destruye riqueza',
  'Número de libertad',
  'Límites',
  'Domingo de los números',
  'Plan de 30 días',
];

const PART_2_CHAPTERS = [
  'Qué vender',
  'Cliente',
  'Precio',
  'Contenido',
  'Publicidad',
  'Venta',
];

const FORMATS = [
  {
    title: 'Guía PDF de 30 páginas',
    desc: 'Lista para leer o imprimir y trabajar sobre sus cifras reales.',
    icon: FileText,
  },
  {
    title: 'Versión EPUB',
    desc: 'Cómoda para leer en su celular o tableta.',
    icon: Smartphone,
  },
  {
    title: 'Cuaderno para llenar (DOCX)',
    desc: 'Editable para completar directamente con sus propios números.',
    icon: FileSpreadsheet,
  },
  {
    title: 'Enlace a los audios',
    desc: 'Acceso directo a la serie completa de audios de Vivienne.',
    icon: Headphones,
  },
];

export default function LibroSalesPage() {
  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#2B1D14] selection:bg-[#6B1F2A] selection:text-[#F7F1E6]">
      {/* 1. PORTADA */}
      <section className="px-5 pt-10 pb-14 sm:pt-16 sm:pb-20 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#6B1F2A] font-semibold">
              Cuaderno de Trabajo · Vivienne Wolski
            </p>

            <h1 className="font-headline text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.06] tracking-[-0.02em] text-[#2B1D14]">
              Cariño, su dinero merece que usted lo conozca
            </h1>

            <p className="text-base sm:text-lg text-[#5C4A3E] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Ordene su dinero y aprenda a generar ingresos, una página a la vez.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center lg:items-start gap-3">
              <a
                href={GUMROAD_CUADERNO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-press w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#52161F] text-[#F7F1E6] font-semibold text-sm tracking-wide shadow-[0_14px_30px_rgba(107,31,42,0.22)] transition"
              >
                <span>Quiero el cuaderno · US$27</span>
                <ArrowRight className="w-4 h-4 text-[#E6D5B8]" />
              </a>
            </div>
          </div>

          {/* Video horizontal 16:9 */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md rounded-2xl overflow-hidden bg-[#2B1D14] border-2 border-[#B08D57] shadow-[0_24px_60px_rgba(43,29,20,0.20)]">
              <video
                src="/video/vsl-vivienne.mp4"
                poster="/images/cuaderno-vivienne-horizontal.jpg"
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video object-cover block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CÓMO SE APRENDE */}
      <section className="bg-[#6B1F2A] text-[#F7F1E6] py-14 sm:py-20 px-5">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#E6D5B8]">
              Método práctico
            </p>
            <h2 className="font-headline text-3xl sm:text-4xl text-[#F7F1E6]">
              Cómo se aprende
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white/[0.06] border border-[#B08D57]/45 space-y-2 text-center md:text-left"
              >
                <h3 className="font-headline text-2xl text-[#E6D5B8]">{item.title}</h3>
                <p className="text-sm sm:text-base text-[#F7F1E6]/90 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. QUÉ CONTIENE · 17 CAPÍTULOS */}
      <section className="py-14 sm:py-20 px-5 max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#B08D57] font-semibold">
            Contenido completo
          </p>
          <h2 className="font-headline text-3xl sm:text-4xl text-[#2B1D14]">
            Qué contiene · 17 capítulos
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ordene su dinero */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFDF8] border border-[#B08D57]/45 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold">
                Capítulos 1 al 11
              </span>
              <h3 className="font-headline text-2xl text-[#2B1D14]">
                Ordene su dinero
              </h3>
            </div>
            <ol className="space-y-2.5 text-sm text-[#5C4A3E]">
              {PART_1_CHAPTERS.map((title, idx) => (
                <li key={idx} className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-[#B08D57] w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{title}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Genere ingresos */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#FFFDF8] border border-[#B08D57]/45 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6B1F2A] font-semibold">
                Capítulos 12 al 17
              </span>
              <h3 className="font-headline text-2xl text-[#2B1D14]">
                Genere ingresos
              </h3>
            </div>
            <ol className="space-y-2.5 text-sm text-[#5C4A3E]">
              {PART_2_CHAPTERS.map((title, idx) => (
                <li key={idx} className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-[#B08D57] w-5 shrink-0">
                    {String(idx + 12).padStart(2, '0')}
                  </span>
                  <span>{title}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4. QUÉ RECIBE */}
      <section className="bg-[#EFE6D5]/60 border-y border-[#B08D57]/30 py-14 sm:py-20 px-5">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#6B1F2A] font-semibold">
              Descarga inmediata
            </p>
            <h2 className="font-headline text-3xl sm:text-4xl text-[#2B1D14]">
              Qué recibe
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FORMATS.map((fmt, idx) => {
              const Icon = fmt.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-[#F7F1E6] border border-[#B08D57]/45 flex flex-col gap-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#6B1F2A] text-[#E6D5B8] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-headline text-xl text-[#2B1D14]">{fmt.title}</h3>
                  <p className="text-sm text-[#5C4A3E] leading-relaxed">{fmt.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. DOS BONOS INCLUIDOS */}
      <section className="py-14 sm:py-20 px-5 max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#B08D57] font-semibold">
            Sin costo adicional
          </p>
          <h2 className="font-headline text-3xl sm:text-4xl text-[#2B1D14]">
            Dos bonos incluidos
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bono 1 */}
          <div className="p-7 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] border-2 border-[#B08D57] space-y-3 shadow-lg">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#E6D5B8]">
              <Sparkles className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Bono 1</span>
            </div>
            <h3 className="font-headline text-2xl text-[#F7F1E6]">Asistente con IA</h3>
            <p className="text-sm text-[#E6D5B8]/90 leading-relaxed">
              Guía para configurarlo en Claude y recibir informes de sus gastos y metas, también por correo.
            </p>
            <p className="text-xs text-[#E6D5B8]/70 pt-1 border-t border-white/10">
              Requiere plan de pago de Claude y un Gmail con los avisos de su banco.
            </p>
          </div>

          {/* Bono 2 */}
          <div className="p-7 rounded-2xl bg-[#2B1D14] text-[#F7F1E6] border-2 border-[#B08D57] space-y-3 shadow-lg">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#E6D5B8]">
              <BookOpen className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Bono 2</span>
            </div>
            <h3 className="font-headline text-2xl text-[#F7F1E6]">
              El Pequeño Guardián del Tesoro
            </h3>
            <p className="text-sm text-[#E6D5B8]/90 leading-relaxed">
              10 cuentos con juegos para niños de 6 a 12 años.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <a
            href={GUMROAD_CUADERNO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="apple-press inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-9 py-4 rounded-xl bg-[#6B1F2A] hover:bg-[#52161F] text-[#F7F1E6] font-semibold text-sm tracking-wide shadow-[0_14px_30px_rgba(107,31,42,0.22)] transition"
          >
            <span>Quiero el cuaderno · US$27</span>
            <ArrowRight className="w-4 h-4 text-[#E6D5B8]" />
          </a>
        </div>
      </section>

      {/* 6. AUDIOS GRATIS */}
      <section className="px-5 pb-16 sm:pb-20 max-w-3xl mx-auto">
        <div className="p-7 sm:p-9 rounded-2xl bg-[#FFFDF8] border border-[#B08D57]/50 text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-[#6B1F2A]/10 text-[#6B1F2A] flex items-center justify-center mx-auto">
            <Headphones className="w-5 h-5" />
          </div>
          <p className="font-headline text-2xl sm:text-3xl text-[#2B1D14]">
            ¿Prefiere empezar escuchando?
          </p>
          <div>
            <a
              href="https://wearethesilent.com/audios"
              className="apple-press inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border-2 border-[#6B1F2A] text-[#6B1F2A] hover:bg-[#6B1F2A] hover:text-[#F7F1E6] font-semibold text-sm transition"
            >
              <span>Quiero los audios gratis</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 7. AVISO */}
      <footer className="border-t border-[#D8CBB8]/80 bg-[#EFE6D5]/50 py-10 px-5">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <p className="text-xs text-[#5C4A3E] max-w-xl mx-auto leading-relaxed">
            Material educativo; no es asesoría financiera ni garantiza resultados. Vivienne Wolski es un personaje creado con inteligencia artificial.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-mono text-[#8A7665]">
            <Link href="/terms-of-service" className="hover:text-[#2B1D14] underline underline-offset-4">
              Términos y Condiciones
            </Link>
            <span>·</span>
            <Link href="/privacy-policy" className="hover:text-[#2B1D14] underline underline-offset-4">
              Política de Privacidad
            </Link>
            <span>·</span>
            <Link href="/cookie-policy" className="hover:text-[#2B1D14] underline underline-offset-4">
              Política de Cookies
            </Link>
            <span>·</span>
            <Link href="/refund-policy" className="hover:text-[#2B1D14] underline underline-offset-4">
              Política de Reembolso
            </Link>
            <span>·</span>
            <Link href="/legal-notice" className="hover:text-[#2B1D14] underline underline-offset-4">
              Aviso Legal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
