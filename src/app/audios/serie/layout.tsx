import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Audios de Vivienne · Serie Completa (10 Episodios) | Vivienne Wolski',
  description:
    'Escucha los 10 audios completos de Vivienne Wolski sobre Dominio del Dinero y Libertad Financiera de corrido y sin esperas, y descarga el Cuaderno de Trabajo oficial.',
};

export default function AudiosSerieLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
