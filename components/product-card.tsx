import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Product } from '@/lib/products';
import { formatCurrency } from '@/lib/utils';

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="panel group bone-frame flex h-full flex-col justify-between p-5 transition duration-300 hover:-translate-y-1 hover:border-dune-200/30">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-dune-300/15 bg-white/5 text-3xl shadow-sand">
            {product.icon}
          </div>
          <div className="rounded-full border border-dune-300/15 bg-black/20 px-3 py-1 text-xs uppercase tracking-[0.24em] text-dune-200/70">
            {product.category}
          </div>
        </div>

        <div className="mt-5">
          <h3 className="font-display text-2xl uppercase tracking-[0.12em] text-bone">{product.title}</h3>
          <p className="mt-3 text-sm leading-7 text-dune-50/72">{product.shortDescription}</p>
        </div>

        {product.duration ? (
          <div className="mt-4 text-xs uppercase tracking-[0.28em] text-dune-200/55">Срок: {product.duration}</div>
        ) : null}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.26em] text-dune-300/55">Цена</div>
          <div className="mt-1 text-2xl font-semibold text-bone">{formatCurrency(product.price)}</div>
        </div>
        <Link href={`/product/${product.slug}`} className="sand-button px-4 py-3 text-sm">
          Купить
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
