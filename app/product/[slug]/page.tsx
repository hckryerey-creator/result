import { notFound } from 'next/navigation';
import { CheckCircle2, Clock3, ScrollText } from 'lucide-react';
import { OrderForm } from '@/components/order-form';
import { SectionHeading } from '@/components/section-heading';
import { productMap, products } from '@/lib/products';
import { formatCurrency } from '@/lib/utils';

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = productMap.get(slug);

  if (!product) {
    notFound();
  }

  const resolvedProduct = product;

  return (
    <section className="container-shell py-10 md:py-14">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div className="panel bone-frame p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-dune-300/15 bg-white/5 text-4xl">
                {resolvedProduct.icon}
              </div>
              <div className="rounded-full border border-dune-300/15 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.28em] text-dune-200/65">
                {resolvedProduct.category}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <SectionHeading
                eyebrow="Карточка товара"
                title={resolvedProduct.title}
                description={resolvedProduct.description}
              />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-dune-300/10 bg-black/20 p-4">
                <div className="text-xs uppercase tracking-[0.26em] text-dune-300/60">Стоимость</div>
                <div className="mt-2 text-3xl font-semibold text-bone">{formatCurrency(resolvedProduct.price)}</div>
              </div>
              <div className="rounded-2xl border border-dune-300/10 bg-black/20 p-4">
                <div className="text-xs uppercase tracking-[0.26em] text-dune-300/60">Срок действия</div>
                <div className="mt-2 flex items-center gap-2 text-lg font-medium text-bone">
                  <Clock3 className="h-5 w-5" />
                  {resolvedProduct.duration ?? 'Разовая покупка'}
                </div>
              </div>
            </div>
          </div>

          <div className="panel bone-frame p-7">
            <div className="flex items-center gap-3">
              <ScrollText className="h-5 w-5 text-bone" />
              <h3 className="font-display text-2xl uppercase tracking-[0.12em] text-bone">Что входит</h3>
            </div>
            <div className="mt-5 space-y-3">
              {resolvedProduct.features.map((feature) => (
                <div key={feature} className="flex items-start gap-3 rounded-2xl border border-dune-300/10 bg-white/5 px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-dune-300" />
                  <span className="text-sm text-dune-50/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <OrderForm product={resolvedProduct} />
      </div>
    </section>
  );
}
