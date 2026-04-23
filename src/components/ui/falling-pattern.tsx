'use client';

export function FallingPattern() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#020617]">

      {/* LAYER 1 — Deep ambient glow (STRONGER) */}
      <div className="absolute inset-0 opacity-60">
        <div className="w-full h-full bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.35)_0%,transparent_55%)] animate-pulse" />
      </div>

      {/* LAYER 2 — Floating depth grid (more visible) */}
      <div className="absolute inset-0 opacity-30 animate-[slowFloat_12s_ease-in-out_infinite]">
        <div className="w-full h-full bg-[radial-gradient(rgba(167,139,250,0.25)_1px,transparent_1px)] bg-[length:28px_28px]" />
      </div>

      {/* LAYER 3 — FALLING PARTICLES (more + brighter) */}
      <div className="absolute inset-0">
        {Array.from({ length: 160 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-[2px] h-[2px] bg-white/70 rounded-full blur-[0.3px]"
            style={{
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              animation: `fall ${3 + Math.random() * 7}s linear infinite`,
              opacity: 0.4 + Math.random() * 0.6,
            }}
          />
        ))}
      </div>

      {/* LAYER 4 — DEPTH VIGNETTE (stronger cinematic feel) */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/50 to-black/95" />

      {/* animations */}
      <style>{`
        @keyframes fall {
          from { transform: translateY(-20px); }
          to { transform: translateY(110vh); }
        }

        @keyframes slowFloat {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(12px); }
        }
      `}</style>
    </div>
  );
}