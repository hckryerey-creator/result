'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getRelativeTime, maskNickname } from '@/lib/utils';

type PurchaseItem = {
  id: string;
  playerNickname: string;
  productName: string;
  createdAt: string;
};

export function LivePurchases() {
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch('/api/recent-purchases', { cache: 'no-store' });
        const data = (await response.json()) as PurchaseItem[];
        if (active) {
          setItems(data);
          setLoading(false);
        }
      } catch (error) {
        console.error(error);
      }
    }

    void load();
    const interval = window.setInterval(load, 10000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const duplicated = [...items, ...items];

  return (
    <section className="container-shell mt-10">
      <div className="panel bone-frame grid gap-6 px-6 py-6 md:grid-cols-[0.8fr_1.2fr] md:px-8">
        <div className="space-y-3">
          <div className="text-xs uppercase tracking-[0.32em] text-dune-300/70">Live-панель покупок</div>
          <h2 className="font-display text-3xl uppercase tracking-[0.16em] text-bone">Караван последних заказов</h2>
          <p className="text-sm leading-7 text-dune-100/70">
            Список обновляется каждые 10 секунд через API и показывает последние покупки игроков в реальном времени.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-dune-300/15 bg-black/20 p-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-night via-night/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-night via-night/70 to-transparent" />

          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, index) => (
                <div
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  className="h-16 animate-pulse rounded-2xl border border-dune-300/10 bg-white/5"
                />
              ))}
            </div>
          ) : (
            <div className="relative h-72 overflow-hidden">
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: items.length > 3 ? '-50%' : 0 }}
                transition={{
                  duration: Math.max(12, items.length * 3),
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="space-y-3"
              >
                {(duplicated.length ? duplicated : items).map((item, index) => (
                  <div
                    // eslint-disable-next-line react/no-array-index-key
                    key={`${item.id}-${index}`}
                    className="rounded-2xl border border-dune-300/10 bg-white/5 px-4 py-4 text-sm text-dune-50/85"
                  >
                    <span className="font-semibold text-bone">{maskNickname(item.playerNickname)}</span>{' '}
                    купил <span className="text-dune-200">{item.productName}</span>{' '}
                    <span className="text-dune-300/70">{getRelativeTime(item.createdAt)}</span>
                  </div>
                ))}
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
