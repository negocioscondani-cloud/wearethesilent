'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Smartphone,
  Play,
  Headphones,
} from 'lucide-react';

const GUMROAD_URL = 'https://viviennewolski.gumroad.com/l/audios-vivienne';

const PAIN_POINTS = [
  {
    title: 'Trabaja mucho y no le queda',
    desc: 'Llega fin de mes y, aunque se esfuerza, no logra ver en qué se fue el dinero.',
  },
  {
    title: 'Las deudas no bajan',
    desc: 'Paga cada mes, pero los intereses hacen que la cifra parezca no moverse.',
  },
  {
    title: 'No sabe por dónde empezar',
    desc: 'Quiere poner orden en sus finanzas, pero nadie se lo explicó de forma clara y práctica.',
  },
];

const GAINS = [
  {
    title: 'Claridad',
    desc: 'Ver sus números reales sobre el papel, sin suposiciones ni miedo.',
  },
  {
    title: 'Control de sus fugas',
    desc: 'Detectar los gastos silenciosos que se llevan su dinero sin que lo note.',
  },
  {
    title: 'Orden para sus deudas',
    desc: 'Un método concreto para saber cuál pagar primero y avanzar paso a paso.',
  },
  {
    title: 'Un plan de 30 días',
    desc: 'Casillas claras para marcar cada tarea hasta cerrar el mes con orden.',
  },
];

const CHAPTERS = [
  { num: '01', title: 'Tiempo y perfil', desc: 'Cómo se relaciona con el dinero y cuánto tiempo le da su respaldo actual.' },
  { num: '02', title: 'Auditoría de fugas', desc: 'Encuentre las fugas pequeñas que suman cientos al año.' },
  { num: '03', title: 'Reparto 25-15-50-10 y colchón', desc: 'Distribuya cada ingreso y arme su fondo de emergencia.' },
  { num: '04', title: 'Deudas', desc: 'Distinga la deuda que destruye de la que construye y ordene sus pagos.' },
  { num: '05', title: 'Inversión e interés compuesto', desc: 'Comprenda cómo crece el dinero en el tiempo, sin tecnicismos.' },
  { num: '06', title: 'Número de libertad', desc: 'Calcule cuánto necesita para vivir con tranquilidad.' },
  { num: '07', title: 'Ingreso extra', desc: 'Caminos prácticos para sumar una segunda entrada de dinero.' },
  { num: '08', title: 'Lo que destruye riqueza', desc: 'Compras trampa y decisiones que parecen éxito pero frenan su avance.' },
  { num: '09', title: 'Plan de 30 días', desc: 'Hoja de ruta diaria con casillas para marcar su progreso.' },
];

const FAQS = [
  {
    q: '¿Cómo lo recibo?',
    a: 'Al completar su compra en Gumroad recibe acceso inmediato en pantalla y un enlace en su correo electrónico para descargar tanto el PDF como el EPUB.',
  },
  {
    q: '¿Sirve con poco ingreso?',
    a: 'Sí. El cuaderno trabaja con porcentajes y con sus números reales, sin importar el tamaño de su ingreso actual. Justamente sirve para darle dirección a cada monto que recibe.',
  },
  {
    q: '¿Se puede imprimir?',
    a: 'Sí. El archivo PDF de 22 páginas está diseñado específicamente para imprimirse en casa y llenarse con lápiz, aunque también puede leerlo o completarlo desde su dispositivo.',
  },
];

export default function LibroSalesPage() {
  const [activeVslPart, setActiveVslPart] = useState<1 | 2>(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#133126] selection:bg-[#133126] selection:text-[#F7F1E6]">
      {/* 1. PORTADA */}
      <section className="px-5 pt-10 pb-14 sm:pt-16 sm:pb-20 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Texto principal */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#B08D57] font-semibold">
              Cuaderno de Trabajo · Vivienne Wolski
            </p>

            <h1 className="font-headline text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] tracking-[-0.02em] text-[#133126]">
              ¿Sabe adónde se va su dinero?
            </h1>

            <p className="text-base sm:text-lg text-[#133126]/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Un cuaderno para mirar sus números sin miedo y hacer un plan.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center lg:items-start gap-3">
              <a
                href={GUMROAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-press w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#133126] hover:bg-[#0E241C] text-[#F7F1E6] font-semibold text-sm tracking-wide shadow-[0_14px_30px_rgba(19,49,38,0.22)] transition"
              >
                <span>Quiero el cuaderno · US$27</span>
                <ArrowRight className="w-4 h-4 text-[#C5A059]" />
              </a>
            </div>
          </div>

          {/* Espacio para video VSL vertical (dos partes seguidas) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[300px] space-y-3">
              <div className="flex items-center justify-center gap-2 p-1 rounded-xl bg-[#133126]/8 border border-[#133126]/15">
                <button
                  type="button"
                  onClick={() => setActiveVslPart(1)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeVslPart === 1
                      ? 'bg-[#133126] text-[#F7F1E6] shadow-sm'
                      : 'text-[#133126]/70 hover:text-[#133126]'
                  }`}
                >
                  Video · Parte 1
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVslPart(2)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeVslPart === 2
                      ? 'bg-[#133126] text-[#F7F1E6] shadow-sm'
                      : 'text-[#133126]/70 hover:text-[#133126]'
                  }`}
                >
                  Video · Parte 2
                </button>
              </div>

              <div className="relative aspect-[9/16] w-full rounded-2xl overflow-hidden bg-[#133126] border-2 border-[#C5A059] shadow-[0_24px_60px_rgba(19,49,38,0.22)] flex flex-col items-center justify-center p-6 text-center text-[#F7F1E6]">
                <Image
                  src="/images/cuaderno-vivienne-vertical.jpg"
                  alt={`Video VSL Parte ${activeVslPart} · Cuaderno de Trabajo`}
                  fill
                  sizes="300px"
                  className="object-cover opacity-30"
                />
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#C5A059] text-[#133126] flex items-center justify-center shadow-lg">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                      VSL Vertical · Parte {activeVslPart} de 2
                    </span>
                    <p className="font-headline text-xl text-[#F7F1E6]">
                      {activeVslPart === 1
                        ? 'Por qué el dinero se va sin avisar'
                        : 'Cómo ordenar sus números en 30 días'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ¿LE PASA ESTO? */}
      <section className="bg-[#133126] text-[#F7F1E6] py-14 sm:py-20 px-5">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
              Punto de partida
            </p>
            <h2 className="font-headline text-3xl sm:text-4xl text-[#F7F1E6]">
              ¿Le pasa esto?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PAIN_POINTS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white/[0.05] border border-[#C5A059]/30 space-y-2"
              >
                <h3 className="font-headline text-xl text-[#C5A059]">{item.title}</h3>
                <p className="text-sm text-[#F7F1E6]/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. LO QUE GANA */}
      <section className="py-14 sm:py-20 px-5 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#B08D57] font-semibold">
            El resultado
          </p>
          <h2 className="font-headline text-3xl sm:text-4xl text-[#133126]">
            Lo que gana con este cuaderno
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GAINS.map((g, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#C5A059]/45 shadow-sm flex items-start gap-3.5"
            >
              <div className="w-7 h-7 rounded-full bg-[#133126] text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h3 className="font-headline text-xl text-[#133126]">{g.title}</h3>
                <p className="text-sm text-[#133126]/75 leading-relaxed">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. QUÉ INCLUYE */}
      <section className="bg-[#EFE6D5]/60 border-y border-[#C5A059]/30 py-14 sm:py-20 px-5">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#B08D57] font-semibold">
              Contenido completo
            </p>
            <h2 className="font-headline text-3xl sm:text-4xl text-[#133126]">
              Qué incluye
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CHAPTERS.map((ch) => (
              <div
                key={ch.num}
                className="p-5 rounded-2xl bg-[#F7F1E6] border border-[#C5A059]/40 space-y-2"
              >
                <span className="text-xs font-mono font-bold text-[#B08D57]">{ch.num}</span>
                <h3 className="font-headline text-lg text-[#133126]">{ch.title}</h3>
                <p className="text-xs sm:text-sm text-[#133126]/75 leading-relaxed">{ch.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FORMATO */}
      <section className="py-14 sm:py-20 px-5 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#B08D57] font-semibold">
            Descarga inmediata
          </p>
          <h2 className="font-headline text-3xl sm:text-4xl text-[#133126]">
            Formato
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#C5A059]/45 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#133126] text-[#C5A059] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline text-xl text-[#133126]">PDF de 22 páginas</h3>
              <p className="text-sm text-[#133126]/75">
                Listo para imprimir en casa y trabajar con lápiz sobre sus cifras reales.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#C5A059]/45 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#133126] text-[#C5A059] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline text-xl text-[#133126]">EPUB para el celular</h3>
              <p className="text-sm text-[#133126]/75">
                Cómodo para leer y consultar en su teléfono o tableta en cualquier momento.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. OFERTA */}
      <section className="px-5 pb-14 sm:pb-20 max-w-3xl mx-auto">
        <div className="p-8 sm:p-10 rounded-3xl bg-[#133126] text-[#F7F1E6] border-2 border-[#C5A059] shadow-[0_24px_60px_rgba(19,49,38,0.28)] text-center space-y-5">
          <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
            Cuaderno de Trabajo · PDF + EPUB
          </p>
          <div className="font-headline text-4xl sm:text-5xl text-[#F7F1E6]">
            US$27
          </div>
          <p className="text-sm text-[#F7F1E6]/80 max-w-md mx-auto">
            Pago único. Acceso inmediato para descargar el PDF de 22 páginas y la versión EPUB.
          </p>
          <a
            href={GUMROAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="apple-press inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-9 py-4 rounded-xl bg-[#C5A059] hover:bg-[#D4B16A] text-[#133126] font-bold text-sm tracking-wide transition shadow-lg"
          >
            <span>Quiero el cuaderno · US$27</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* 7. AUDIOS GRATIS */}
      <section className="px-5 pb-14 sm:pb-20 max-w-3xl mx-auto">
        <div className="p-7 sm:p-9 rounded-2xl bg-[#FFFDF8] border border-[#C5A059]/50 text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-[#133126]/10 text-[#133126] flex items-center justify-center mx-auto">
            <Headphones className="w-5 h-5" />
          </div>
          <h2 className="font-headline text-2xl sm:text-3xl text-[#133126]">
            ¿Prefiere empezar sin pagar?
          </h2>
          <p className="text-sm text-[#133126]/75 max-w-md mx-auto">
            Deje su nombre y correo electrónico para escuchar los audios gratuitos de Vivienne Wolski.
          </p>
          <div>
            <a
              href="https://wearethesilent.com/audios"
              className="apple-press inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border-2 border-[#133126] text-[#133126] hover:bg-[#133126] hover:text-[#F7F1E6] font-semibold text-sm transition"
            >
              <span>Quiero los audios gratis</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 8. PREGUNTAS FRECUENTES */}
      <section className="px-5 pb-16 sm:pb-24 max-w-3xl mx-auto space-y-6">
        <h2 className="font-headline text-3xl sm:text-4xl text-[#133126] text-center">
          Preguntas frecuentes
        </h2>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#FFFDF8] border border-[#C5A059]/40 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-semibold text-sm sm:text-base text-[#133126]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#B08D57] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#133126]/75 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. PIE */}
      <footer className="border-t border-[#C5A059]/30 bg-[#EFE6D5]/50 py-10 px-5">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <p className="text-xs text-[#133126]/70 max-w-xl mx-auto leading-relaxed">
            Vivienne es un personaje creado con IA. Contenido educativo, no es asesoría financiera ni promete resultados.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-mono text-[#133126]/65">
            <Link href="/terms-of-service" className="hover:text-[#133126] underline underline-offset-4">
              Términos y Condiciones
            </Link>
            <span>·</span>
            <Link href="/privacy-policy" className="hover:text-[#133126] underline underline-offset-4">
              Política de Privacidad
            </Link>
            <span>·</span>
            <Link href="/cookie-policy" className="hover:text-[#133126] underline underline-offset-4">
              Política de Cookies
            </Link>
            <span>·</span>
            <Link href="/refund-policy" className="hover:text-[#133126] underline underline-offset-4">
              Política de Reembolso
            </Link>
            <span>·</span>
            <Link href="/legal-notice" className="hover:text-[#133126] underline underline-offset-4">
              Aviso Legal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
