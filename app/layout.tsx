import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Cinzel, Inter } from 'next/font/google';
import './globals.css';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';

const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: 'ZerraLand — магазин Minecraft-сервера',
  description: 'Пустынный магазин Minecraft-сервера с привилегиями, кейсами и услугами.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body className={`${cinzel.variable} ${inter.variable}`}>
        <div className="relative min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-desert-radial" />
          <Header />
          <main className="relative z-10 pb-16">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
