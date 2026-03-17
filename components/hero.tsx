'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CopyIpButton } from '@/components/copy-ip-button';
import { DesertParticles } from '@/components/desert-particles';

const serverIp = process.env.NEXT_PUBLIC_SERVER_IP || 'play.zerraland.net';

export function Hero() {
  return (
    <section className="container-shell pt-10 md:pt-16">
      <div className="panel bone-frame relative grid gap-10 overflow-hidden px-6 py-10 md:grid-cols-[1.2fr_0.8fr] md:px-10 md:py-14">
        <DesertParticles />
        <div className="sand-haze" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 space-y-6"
        >
          <div className="inline-flex items-center rounded-full border border-dune-300/20 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.32em] text-dune-200/70">
            Ванильный сервер • Minecraft survival
          </div>
          <div className="space-y-4">
            <h1 className="font-display text-5xl uppercase leading-none tracking-[0.18em] text-bone md:text-7xl">
              ZerraLand
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-dune-50/80 md:text-xl">
              Один мир — одна история. Пройди через песчаные бури, древние кости титанов и руины
              цивилизации, чтобы оставить свой след в пустыне.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl border border-dune-300/20 bg-black/20 px-5 py-4">
              <div className="text-xs uppercase tracking-[0.28em] text-dune-300/60">IP сервера</div>
              <div className="mt-1 text-2xl font-semibold text-bone">{serverIp}</div>
            </div>
            <CopyIpButton />
            <Link href="/shop" className="ghost-button">
              Перейти в магазин
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative z-10 flex min-h-[360px] items-end"
        >
          <div className="relative w-full rounded-[32px] border border-dune-200/15 bg-gradient-to-br from-dune-300/12 via-dune-600/10 to-transparent p-6 shadow-panel">
            <div className="absolute inset-0 rounded-[32px] bg-[radial-gradient(circle_at_top,rgba(240,222,189,0.12),transparent_45%)]" />
            <div className="relative space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.32em] text-dune-200/60">Актуально</div>
                  <div className="mt-2 font-display text-2xl uppercase tracking-[0.16em] text-bone">
                    Первый сезон
                  </div>
                </div>
              </div>

              <div className="rounded-[24px] border border-dune-300/15 bg-black/20 p-5">
                <div className="grid grid-cols-3 gap-4 text-sm text-dune-100/70">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-dune-300/60">Онлайн</div>
                    <div className="mt-2 text-2xl font-semibold text-bone">124</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-dune-300/60">Сезон</div>
                    <div className="mt-2 text-2xl font-semibold text-bone">01</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-dune-300/60">Ивенты</div>
                    <div className="mt-2 text-2xl font-semibold text-bone">Часто</div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {['Лучшая модерация', 'Активное комьюнити', 'Кастомные плагины', 'Тематические ивенты'].map(
                  (item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-dune-300/10 bg-white/5 px-4 py-3 text-sm text-dune-50/80"
                    >
                      {item}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
