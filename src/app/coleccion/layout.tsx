import type { Metadata } from 'next';

const BASE_URL = 'https://wearethesilent.com';

export const metadata: Metadata = {
  title: 'Colección completa Vivienne Wolski | Libro, Cuentos, Juego y Workbook',
  description:
    'Todo el universo práctico de Vivienne Wolski en un solo paquete: WorkBook ($27), El Pequeño Guardián del Tesoro ($17) y Cuentos para dormir y juego ($9). Valor total $53 USD — llévalo completo por $43 USD y ahorra $10.',
  alternates: {
    canonical: `${BASE_URL}/coleccion`,
  },
  openGraph: {
    title: 'Colección completa Vivienne Wolski · $43 USD (ahorras $10)',
    description:
      'Libro ilustrado, 10 cuentos para dormir, app interactiva de frascos y WorkBook práctico de 22 páginas. Todo en un solo paquete.',
    url: `${BASE_URL}/coleccion`,
    siteName: 'Vivienne Wolski',
    images: [
      {
        url: `${BASE_URL}/images/coleccion/portada-coleccion.png`,
        width: 1280,
        height: 720,
        alt: 'Colección completa Vivienne Wolski',
      },
    ],
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Colección completa Vivienne Wolski · $43 USD',
    description:
      'WorkBook + El Pequeño Guardián del Tesoro + Cuentos para dormir y juego. Ahorra $10 USD.',
    images: [`${BASE_URL}/images/coleccion/portada-coleccion.png`],
  },
};

export default function ColeccionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
