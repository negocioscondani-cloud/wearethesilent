'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  BookOpen,
  Moon,
  Gamepad2,
  PenTool,
  ShieldCheck,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

const BUNDLE_URL = 'https://viviennewolski.gumroad.com/l/Coleccion_completa';

interface BundleProduct {
  id: string;
  tag: string;
  audience: string;
  title: string;
  subtitle: string;
  price: number;
  url: string;
  image: string;
  icon: 'workbook' | 'book' | 'game';
  highlights: string[];
}

const PRODUCTS: BundleProduct[] = [
  {
    id: 'workbook',
    tag: 'Para ti · Adultos',
    audience: 'Compañero de los 10 audios',
    title: 'WorkBook Vivienne Wolski',
    subtitle:
      'Los audios te explican. Este cuaderno te sienta con papel, lápiz y tus cifras reales para ordenar tu dinero sin tecnicismos.',
    price: 27,
    url: 'https://viviennewolski.gumroad.com/l/audios-vivienne',
    image: '/images/coleccion/thumb-workbook.jpg',
    icon: 'workbook',
    highlights: [
      'PDF de 22 páginas listo para imprimir o llenar',
      'Versión EPUB para celular y tablet',
      'Sistema 25-15-50-10 y auditoría de fugas',
      'Método avalancha, fondos indexados y regla del 25',
      'Plan práctico de 30 días con casillas',
    ],
  },
  {
    id: 'guardian',
    tag: 'Para la familia · 6 a 12 años',
    audience: 'Guía PDF ilustrada',
    title: 'El Pequeño Guardián del Tesoro',
    subtitle:
      'Diez misiones semanales para hacer en la mesa familiar y que tus hijos aprendan, practiquen y terminen enseñando lo que saben.',
    price: 17,
    url: 'https://viviennewolski.gumroad.com/l/guardian-del-tesoro',
    image: '/images/coleccion/thumb-guardian.jpg',
    icon: 'book',
    highlights: [
      '10 misiones guiadas de 15 a 20 minutos',
      'Los 3 grados: Aprendiz, Guardián y Maestro',
      'Etiquetas para los 3 frascos y tarjetas recortables',
      'Hoja del Pacto de la Mesa y Jardín de Frijoles',
      'Diploma imprimible y Árbol del Tesoro familiar',
    ],
  },
  {
    id: 'cuentos',
    tag: 'De día y de noche · Niños',
    audience: 'Audiolibro + App interactiva',
    title: 'Cuentos para dormir y juego del Guardián',
    subtitle:
      'De día recorren el caminito, cumplen tareas y cuidan a su compañero de 16 bits. De noche escuchan los 10 cuentos narrados por Vivienne.',
    price: 9,
    url: 'https://viviennewolski.gumroad.com/l/cuentos-y-juego',
    image: '/images/coleccion/thumb-cuentos-juego.jpg',
    icon: 'game',
    highlights: [
      'Reproductor nocturno con 10 cuentos y temporizador',
      'App instalable «Mis Tres Frascos» (sin anuncios)',
      'Caminito de 10 misiones con monedas y tareas',
      'Aprobación parental con clave de 4 dígitos',
      'Compañero 16 bits que crece al ahorrar y compartir',
    ],
  },
];

const FAQS = [
  {
    q: '¿Qué recibo exactamente al comprar la colección?',
    a: 'Recibes acceso digital inmediato a los 3 productos completos en Gumroad: el WorkBook (PDF imprimible + EPUB), la guía ilustrada El Pequeño Guardián del Tesoro y el paquete Cuentos para dormir y juego del Guardián (10 audios + app interactiva).',
  },
  {
    q: '¿Cuánto ahorro frente a comprar cada producto por separado?',
    a: 'Por separado suman $53 USD ($27 + $17 + $9). Con la Colección completa pagas $43 USD en un solo pago único — ahorras $10 USD de inmediato.',
  },
  {
    q: '¿Funciona en teléfono, tablet y computadora?',
    a: 'Sí. Los PDFs se leen o imprimen desde cualquier dispositivo, el EPUB se abre en celular o tablet, los cuentos funcionan con pantalla bloqueada y la app de los frascos se puede instalar directo en la pantalla de inicio en iOS y Android.',
  },
  {
    q: '¿Para qué edades está pensada la parte infantil?',
    a: 'Para niños de 6 a 12 años. Los más pequeños juegan acompañados de mamá o papá; los mayores leen, reparten sus monedas y dirigen las misiones en familia.',
  },
  {
    q: '¿Es una suscripción o un pago único?',
    a: 'Es un pago único de $43 USD. Sin cobros mensuales ni renovaciones automáticas. Descargas los archivos una vez y quedan contigo.',
  },
];

const STARS = [
  { top: '4%', left: '7%', size: 2.5, delay: '0s', dur: '4.4s' },
  { top: '8%', left: '24%', size: 2, delay: '1.2s', dur: '5.1s' },
  { top: '6%', left: '49%', size: 3, delay: '0.5s', dur: '4.8s' },
  { top: '12%', left: '73%', size: 2, delay: '1.8s', dur: '4.2s' },
  { top: '7%', left: '91%', size: 2.5, delay: '0.9s', dur: '5.4s' },
  { top: '22%', left: '12%', size: 2, delay: '2.1s', dur: '4.6s' },
  { top: '19%', left: '84%', size: 3, delay: '0.3s', dur: '5.0s' },
  { top: '34%', left: '5%', size: 2.5, delay: '1.5s', dur: '4.5s' },
  { top: '39%', left: '94%', size: 2, delay: '2.4s', dur: '4.9s' },
  { top: '52%', left: '9%', size: 2, delay: '0.7s', dur: '5.2s' },
  { top: '66%', left: '92%', size: 2.5, delay: '1.9s', dur: '4.3s' },
  { top: '79%', left: '11%', size: 3, delay: '0.4s', dur: '5.1s' },
  { top: '88%', left: '82%', size: 2, delay: '1.4s', dur: '4.7s' },
];

export default function ColeccionCompletaPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyCta(window.scrollY > 460);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const renderProductIcon = (icon: BundleProduct['icon']) => {
    if (icon === 'workbook') return <PenTool className="w-4 h-4 text-[#E6CA7A]" />;
    if (icon === 'book') return <BookOpen className="w-4 h-4 text-[#E6CA7A]" />;
    return <Gamepad2 className="w-4 h-4 text-[#E6CA7A]" />;
  };

  return (
    <div
      className="min-h-screen text-[#FBF6EC] relative overflow-x-hidden selection:bg-[#E6CA7A] selection:text-[#1A1735]"
      style={{
        background:
          'radial-gradient(ellipse 90% 50% at 50% -10%, #342C66 0%, #231E46 42%, #1A1735 78%, #121028 100%)',
      }}
    >
      {/* Subtle twinkling stars — disabled cleanly under prefers-reduced-motion */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#E6CA7A] apple-star"
            style={{
              top: st.top,
              left: st.left,
              width: `${st.size}px`,
              height: `${st.size}px`,
              animationDelay: st.delay,
              animationDuration: st.dur,
              boxShadow: '0 0 8px rgba(230,202,122,0.75)',
            }}
          />
        ))}
      </div>

      {/* Translucent floating navigation bar (Apple material hierarchy) */}
      <header className="apple-glass-midnight sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="apple-press inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-[#FBF6EC]/80 hover:text-[#FBF6EC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Vivienne Wolski</span>
          </Link>

          <span className="hidden md:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#E6CA7A]/90 font-semibold">
            Colección completa · 3 productos
          </span>

          <a
            href={BUNDLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="apple-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E6CA7A] hover:bg-[#F0D994] text-[#1A1735] text-xs font-bold tracking-[0.01em] transition-colors shadow-[0_6px_20px_rgba(230,202,122,0.28)]"
          >
            <span>Obtener · $43</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      <main className="relative z-10 pb-28 sm:pb-16">
        {/* HERO SECTION — Calm, spacious, high-contrast */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[#E6CA7A]/35 text-[#E6CA7A] text-[11px] font-bold uppercase tracking-[0.18em]">
                <Sparkles className="w-3 h-3" />
                <span>Colección Vivienne Wolski</span>
              </div>

              <h1 className="font-headline apple-display text-4xl sm:text-5xl lg:text-[3.75rem] text-[#FBF6EC] font-bold">
                Colección{' '}
                <span className="italic font-semibold text-[#E6CA7A]">completa</span>
              </h1>

              <p className="text-base sm:text-lg text-[#FBF6EC]/80 leading-[1.6] max-w-xl mx-auto lg:mx-0">
                Libro, cuentos para dormir, juego interactivo y WorkBook. Todo lo que tu familia
                necesita para ordenar el dinero — reunido en un solo paquete.
              </p>

              {/* Minimal pill badges matching official cover */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[#E6CA7A]/30 text-xs font-bold text-[#FBF6EC]">
                  <BookOpen className="w-3.5 h-3.5 text-[#E6CA7A]" />
                  <span>Libro ilustrado</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[#E6CA7A]/30 text-xs font-bold text-[#FBF6EC]">
                  <Moon className="w-3.5 h-3.5 text-[#E6CA7A]" />
                  <span>10 cuentos</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[#E6CA7A]/30 text-xs font-bold text-[#FBF6EC]">
                  <Gamepad2 className="w-3.5 h-3.5 text-[#E6CA7A]" />
                  <span>App de juego</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[#E6CA7A]/30 text-xs font-bold text-[#FBF6EC]">
                  <PenTool className="w-3.5 h-3.5 text-[#E6CA7A]" />
                  <span>WorkBook</span>
                </span>
              </div>

              {/* Direct price + CTA */}
              <div className="pt-3 flex flex-col sm:flex-row items-center lg:items-center justify-center lg:justify-start gap-4">
                <a
                  href={BUNDLE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-press w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-b from-[#ECD48B] to-[#C9A249] text-[#1A1735] font-extrabold text-sm tracking-[0.02em] shadow-[0_14px_36px_rgba(201,162,73,0.34)] hover:brightness-105 transition-[filter,transform]"
                >
                  <span>Obtener la colección · $43</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-sm text-[#FBF6EC]/50 line-through">$53 USD</span>
                    <span className="text-xs font-bold text-[#E6CA7A] bg-[#E6CA7A]/15 px-2.5 py-0.5 rounded-full">
                      Ahorras $10
                    </span>
                  </div>
                  <span className="block text-[11px] text-[#FBF6EC]/60 mt-0.5">
                    Pago único · Descarga inmediata
                  </span>
                </div>
              </div>
            </div>

            {/* Right Cover Artwork */}
            <div className="lg:col-span-6">
              <a
                href={BUNDLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-press block rounded-[28px] overflow-hidden border border-[#E6CA7A]/35 shadow-[0_32px_70px_rgba(6,5,18,0.62)] bg-[#1E1B3A]"
              >
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src="/images/coleccion/portada-coleccion.png"
                    alt="Colección completa Vivienne Wolski: Libro, 10 cuentos, Juego y WorkBook por $43 USD"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 560px"
                    className="object-cover"
                  />
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* THE 3 PRODUCTS — Clean, spacious breakdown */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-white/10">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6CA7A] font-bold">
              Qué incluye el paquete
            </p>
            <h2 className="font-headline apple-display text-3xl sm:text-4xl lg:text-[2.75rem] text-[#FBF6EC]">
              Tres herramientas pensadas para{' '}
              <span className="italic font-semibold text-[#E6CA7A]">toda la familia</span>
            </h2>
            <p className="text-sm sm:text-base text-[#FBF6EC]/72 leading-[1.6]">
              Primero ordenas tus propios números. Luego se los enseñas a tus hijos jugando de día y escuchando cuentos de noche.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRODUCTS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-[26px] bg-white/[0.045] border border-[#E6CA7A]/22 overflow-hidden backdrop-blur-md transition-[border-color,transform] duration-300 hover:border-[#E6CA7A]/50"
              >
                <div className="relative aspect-[16/10] w-full bg-[#15132E] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 92vw, 360px"
                    className="object-cover"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E6CA7A]">
                      {renderProductIcon(item.icon)}
                      <span>{item.tag}</span>
                    </span>
                    <span className="text-xs font-bold text-[#FBF6EC]/65 bg-white/[0.07] px-2.5 py-1 rounded-full">
                      ${item.price} solo
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-headline text-2xl text-[#FBF6EC] leading-[1.18] tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#FBF6EC]/50 font-semibold">
                      {item.audience}
                    </p>
                  </div>

                  <p className="text-sm text-[#FBF6EC]/78 leading-[1.55]">{item.subtitle}</p>

                  <ul className="space-y-2.5 pt-1 text-[13.5px] text-[#FBF6EC]/86 flex-1">
                    {item.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#E6CA7A] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#E6CA7A] font-semibold">Incluido en la colección</span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#FBF6EC]/55 hover:text-[#FBF6EC] transition-colors"
                    >
                      <span>Ver solo</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PRICE COMPARISON — Honest, crisp Apple clarity */}
        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="rounded-[30px] bg-[#FBF6EC] text-[#2B1D14] border-2 border-[#E6CA7A] shadow-[0_28px_70px_rgba(7,6,18,0.48)] p-7 sm:p-11">
            <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8E6A20]">
                Resumen de la colección
              </p>
              <h2 className="font-headline apple-display text-3xl sm:text-4xl text-[#2B1D14]">
                Todo junto, más simple y por{' '}
                <span className="italic font-semibold text-[#6B1F2A]">menos</span>
              </h2>
            </div>

            <div className="divide-y divide-[#EADFC8] text-sm sm:text-base">
              {PRODUCTS.map((p) => (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-semibold text-[#2B1D14]">{p.title}</span>
                  <span className="font-mono text-[#7C6A5B] shrink-0">${p.price} USD</span>
                </div>
              ))}
              <div className="py-3.5 flex items-center justify-between gap-4 text-[#7C6A5B]">
                <span>Total por separado</span>
                <span className="font-mono line-through">$53 USD</span>
              </div>
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="font-headline text-2xl sm:text-3xl text-[#2B1D14] font-bold">
                  Colección completa
                </span>
                <div className="text-right">
                  <span className="font-headline text-3xl sm:text-4xl font-bold text-[#6B1F2A]">
                    $43
                  </span>
                  <span className="text-xs font-mono text-[#7C6A5B] ml-1">USD</span>
                  <span className="block text-xs font-bold text-[#4D7844]">Ahorras $10 USD</span>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <a
                href={BUNDLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-press w-full py-4 px-6 rounded-2xl bg-[#1A1735] hover:bg-[#2C2654] text-[#FBF6EC] font-bold text-sm sm:text-base tracking-[0.01em] transition-colors flex items-center justify-center gap-2.5 shadow-[0_14px_30px_rgba(26,23,53,0.28)]"
              >
                <span>Descargar la Colección completa por $43</span>
                <ArrowRight className="w-4 h-4 text-[#E6CA7A]" />
              </a>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#6B5A4D] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4D7844]" />
                  Pago seguro en Gumroad
                </span>
                <span>·</span>
                <span>Acceso inmediato a tu correo</span>
                <span>·</span>
                <span>Pago único, sin suscripción</span>
              </div>
            </div>
          </div>
        </section>

        {/* QUOTE */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 py-10 text-center space-y-4">
          <blockquote className="font-headline italic text-2xl sm:text-3xl text-[#E6CA7A] leading-[1.35]">
            &ldquo;Las fortunas no se heredan, cariño. Se heredan las costumbres.&rdquo;
          </blockquote>
          <p className="text-xs uppercase tracking-[0.26em] text-[#FBF6EC]/60">
            — Vivienne Wolski
          </p>
        </section>

        {/* FAQ — Smooth expandable accordions */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="text-center space-y-2 mb-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6CA7A] font-bold">
              Preguntas frecuentes
            </p>
            <h2 className="font-headline apple-display text-3xl sm:text-4xl text-[#FBF6EC]">
              Todo claro antes de empezar
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/[0.045] border border-white/10 overflow-hidden transition-colors hover:border-[#E6CA7A]/35"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="apple-press w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#FBF6EC]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#E6CA7A] shrink-0 transition-transform duration-300 ease-out ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm text-[#FBF6EC]/78 leading-[1.6]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* DISCLAIMER */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-8 text-center">
          <p className="text-[11.5px] text-[#FBF6EC]/50 leading-[1.6]">
            Contenido educativo para familias y adultos. Las cifras y ejemplos incluidos son ilustrativos y no constituyen asesoría financiera personal.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 px-6 md:px-12 pb-28 sm:pb-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#FBF6EC]/55">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/" className="hover:text-[#FBF6EC] transition-colors">
              Vivienne Wolski
            </Link>
            <span>·</span>
            <Link href="/cuaderno" className="hover:text-[#FBF6EC] transition-colors">
              WorkBook
            </Link>
            <span>·</span>
            <Link href="/guardian" className="hover:text-[#FBF6EC] transition-colors">
              El Guardián
            </Link>
          </div>
          <span>© {new Date().getFullYear()} Vivienne Wolski</span>
        </div>
      </footer>

      {/* Mobile sticky translucent purchase bar (appears smoothly after scrolling past hero) */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 sm:hidden p-3 pb-[calc(12px+env(safe-area-inset-bottom))] apple-glass-midnight border-t border-[#E6CA7A]/30 transition-all duration-300 ${
          showStickyCta
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#E6CA7A]">
              Ahorras $10 USD
            </span>
            <span className="block font-headline text-lg font-bold text-[#FBF6EC] leading-none">
              $43 <span className="text-xs font-mono text-[#FBF6EC]/55 line-through">$53</span>
            </span>
          </div>

          <a
            href={BUNDLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="apple-press flex-1 max-w-[230px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#ECD48B] to-[#C9A249] text-[#1A1735] font-extrabold text-xs text-center inline-flex items-center justify-center gap-1.5 shadow-lg"
          >
            <span>Obtener colección</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
