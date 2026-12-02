import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Club Wolski · Comunidad Privada de Vivienne Wolski',
  description:
    'Comunidad privada de Vivienne Wolski: foro de conversación, aula con episodios largos cada 15 días sobre un tema específico y calendario de estrenos.',
};

export default function ComunidadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
