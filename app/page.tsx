import Link from 'next/link';
import { ArrowRight, Bone, Shield, Sparkles } from 'lucide-react';
import { Hero } from '@/components/hero';
import { LivePurchases } from '@/components/live-purchases';
import { ProductCard } from '@/components/product-card';
import { SectionHeading } from '@/components/section-heading';
import { popularProducts } from '@/lib/products';

const highlights = [
  {
    title: 'Активная работа с комьюнити',
    description: 'Быстрые ответы модерации, помощь в любое время. Даже команда проекта не остаётся в стороне.',
    icon: Bone,
  },
  {
    title: 'Современный донат-магазин',
    description: 'Быстрая оплата, промокоды, live-панель покупок и мгновенная выдача через RCON.',
    icon: Sparkles,
  },
  {
    title: 'Справедливые правила',
    description: 'Донат дополняет геймплей, а не ломает баланс. Главный фокус — стиль, комфорт и удобство.',
    icon: Shield,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10 md:space-y-14">
      <Hero />
      <LivePurchases />

      <section className="container-shell">
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel bone-frame p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dune-300/15 bg-white/5 text-bone">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl uppercase tracking-[0.12em] text-bone">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-dune-100/72">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-shell space-y-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Популярное"
            title="Избранные товары"
            description="Четыре самые популярные позиции магазина для быстрого старта и комфортной игры на ZerraLand."
          />
          <Link href="/shop" className="ghost-button self-start md:self-auto">
            Смотреть весь каталог
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {popularProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
