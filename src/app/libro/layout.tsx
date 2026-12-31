import type { Metadata } from 'next';

const BASE_URL = 'https://wearethesilent.com';

export const metadata: Metadata = {
  title: 'Cuaderno de Trabajo | Vivienne Wolski',
  description:
    'Un cuaderno para mirar sus números sin miedo y hacer un plan. PDF de 22 páginas para imprimir + EPUB para el celular. US$27.',
  alternates: {
    canonical: `${BASE_URL}/libro`,
  },
  openGraph: {
    title: '¿Sabe adónde se va su dinero? · Cuaderno de Trabajo de Vivienne Wolski',
    description:
      'Un cuaderno para mirar sus números sin miedo y hacer un plan. PDF de 22 páginas + EPUB.',
    url: `${BASE_URL}/libro`,
    siteName: 'Vivienne Wolski',
    images: [
      {
        url: `${BASE_URL}/images/cuaderno-vivienne-vertical.jpg`,
        width: 900,
        height: 1500,
        alt: 'Cuaderno de Trabajo de Vivienne Wolski',
      },
    ],
    locale: 'es_ES',
    type: 'website',
  },
};

export default function LibroLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
