import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-shell flex min-h-[60vh] items-center justify-center py-16">
      <div className="panel bone-frame max-w-xl p-10 text-center">
        <div className="font-display text-4xl uppercase tracking-[0.18em] text-bone">Товар не найден</div>
        <p className="mt-4 text-dune-100/72">Похоже, этот артефакт затерялся где-то под песками ZerraLand.</p>
        <Link href="/shop" className="sand-button mt-8">
          Вернуться в магазин
        </Link>
      </div>
    </section>
  );
}
