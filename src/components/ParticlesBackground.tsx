"use client";

export default function ParticlesBackground() {
  const dots = Array.from({ length: 40 }, (_, i) => i);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5" />
      {dots.map((i) => (
        <div
          key={i}
          className="absolute rounded-full bg-emerald-400/20 animate-float"
          style={{
            width: 4 + (i % 4),
            height: 4 + (i % 4),
            left: `${(i * 7) % 100}%`,
            top: `${(i * 11) % 100}%`,
            animationDelay: `${i * 0.15}s`,
            animationDuration: `${4 + (i % 3)}s`,
          }}
        />
      ))}
      {dots.map((i) => (
        <div
          key={`t-${i}`}
          className="absolute rounded-full bg-teal-400/15 animate-float-slow"
          style={{
            width: 3 + (i % 3),
            height: 3 + (i % 3),
            left: `${(i * 13 + 20) % 100}%`,
            top: `${(i * 17 + 10) % 100}%`,
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}
