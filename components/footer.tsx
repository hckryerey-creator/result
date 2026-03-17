import Link from 'next/link';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-dune-300/10 bg-night/70">
      <div className="container-shell flex flex-col gap-6 py-8 text-sm text-dune-100/60 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-display text-lg uppercase tracking-[0.2em] text-bone">ZerraLand</div>
          <p className="mt-2 max-w-xl leading-6">
            Официальный магазин проекта Minecraft ZerraLand. © 2026. Все права защищены.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/rules" className="hover:text-bone">Правила</Link>
          <Link href="/support" className="hover:text-bone">Поддержка</Link>
          <Link href="/shop" className="hover:text-bone">Каталог</Link>
        </div>
      </div>
    </footer>
  );
}
