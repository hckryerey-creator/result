'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Product, ProductCategory, shopCategories } from '@/lib/products';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

export function CatalogTabs({ products }: { products: Product[] }) {
  const [active, setActive] = useState<ProductCategory>('Привилегии');

  const filtered = useMemo(
    () => products.filter((product) => product.category === active),
    [active, products],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        {shopCategories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActive(category)}
            className={cn(
              'rounded-2xl border px-5 py-3 text-sm font-semibold transition',
              active === category
                ? 'border-dune-200/40 bg-dune-200/12 text-bone shadow-sand'
                : 'border-dune-300/15 bg-white/5 text-dune-50/75 hover:border-dune-200/25',
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <motion.div
        key={active}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        {filtered.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </motion.div>
    </div>
  );
}
