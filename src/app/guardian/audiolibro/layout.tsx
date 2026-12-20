import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'El Pequeño Guardián del Tesoro · Cuentos para dormir | Vivienne Wolski',
  description: 'Audiolibro exclusivo para compradores de El Pequeño Guardián del Tesoro.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-snippet': 0,
    },
  },
};

export default function GuardianAudiolibroLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
