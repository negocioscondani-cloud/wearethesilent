import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Privado · El Pequeño Guardián del Tesoro',
  description: 'Panel administrativo privado de lista de espera.',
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

export default function GuardianAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
