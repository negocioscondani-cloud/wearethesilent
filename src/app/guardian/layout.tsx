import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'El Pequeño Guardián del Tesoro · Audiolibro + PDF | Vivienne Wolski',
  description:
    'Audiolibro de cuentos para dormir + Guía PDF ilustrada para niños de 6 a 12 años: 10 misiones semanales, 3 frascos mágicos, juegos en familia, el Árbol del Tesoro y materiales imprimibles.',
};

export default function GuardianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
