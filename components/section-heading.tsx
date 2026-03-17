import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={cn('space-y-3', align === 'center' && 'mx-auto text-center')}>
      {eyebrow ? (
        <div className="text-xs uppercase tracking-[0.34em] text-dune-300/70">{eyebrow}</div>
      ) : null}
      <h2 className="section-title">{title}</h2>
      {description ? <p className="section-subtitle">{description}</p> : null}
    </div>
  );
}
