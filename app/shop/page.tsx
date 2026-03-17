import { CatalogTabs } from '@/components/catalog-tabs';
import { SectionHeading } from '@/components/section-heading';
import { products } from '@/lib/products';

export default function ShopPage() {
  return (
    <section className="container-shell py-10 md:py-14">
      <div className="space-y-8">
        <SectionHeading
          eyebrow="Каталог"
          title="Магазин ZerraLand"
          description="Переключай категории без перезагрузки страницы: привилегии, кейсы, токены и игровые услуги."
        />
        <CatalogTabs products={products} />
      </div>
    </section>
  );
}
