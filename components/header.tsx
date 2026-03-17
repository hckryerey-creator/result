'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Skull } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Главная' },
  { href: '/shop', label: 'Магазин' },
  { href: '/rules', label: 'Правила' },
  { href: '/support', label: 'Поддержка' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-dune-300/10 bg-night/70 backdrop-blur-xl">
      <div className="container-shell flex min-h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dune-300/20 bg-dune-700/40 shadow-sand">
            <Skull className="h-6 w-6 text-bone" />
          </div>
          <div>
            <div className="font-display text-xl uppercase tracking-[0.24em] text-bone">ZerraLand</div>
            <div className="text-xs uppercase tracking-[0.3em] text-dune-200/50">ОФИЦИАЛЬНЫЙ МАГАЗИН</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-2xl px-4 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-dune-300/15 text-bone'
                    : 'text-dune-100/80 hover:bg-white/5 hover:text-dune-50',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-dune-300/20 bg-white/5 text-dune-50 md:hidden"
          aria-label="Открыть меню"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open ? (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="container-shell pb-4 md:hidden"
        >
          <div className="panel space-y-2 p-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'block rounded-2xl px-4 py-3 text-sm font-medium',
                  pathname === item.href ? 'bg-dune-300/15 text-bone' : 'text-dune-50/80',
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      ) : null}
    </header>
  );
}
