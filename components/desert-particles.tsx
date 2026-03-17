export function DesertParticles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {[...Array(12)].map((_, index) => (
        <span
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          className="absolute animate-drift rounded-full bg-dune-200/10 blur-3xl"
          style={{
            top: `${5 + index * 7}%`,
            left: `${(index * 11) % 100}%`,
            width: `${80 + (index % 4) * 28}px`,
            height: `${50 + (index % 5) * 20}px`,
            animationDelay: `${index * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}
