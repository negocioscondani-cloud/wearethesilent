import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Audios de Vivienne · Escuchar | Vivienne Wolski',
  manifest: '/manifest-audios.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Vivienne Audios',
    statusBarStyle: 'default',
  },
};

export default function AudiosEscucharLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
