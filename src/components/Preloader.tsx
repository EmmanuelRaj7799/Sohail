import { useEffect, useState } from 'react';
import { WEDDING_DETAILS } from '../data/wedding';
import { CrescentEmblem, HangingLantern, RotatingGeometricMandala } from './Ornaments';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 2600;
    let raf = 0;

    const frame = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        raf = window.requestAnimationFrame(frame);
      } else {
        setClosing(true);
        window.setTimeout(onComplete, 600);
      }
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [onComplete]);

  const handleSkip = () => {
    setClosing(true);
    window.setTimeout(onComplete, 320);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#012418] px-6 text-center transition-opacity duration-700 ${
        closing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-label="Loading royal wedding invitation"
    >
      {/* Subtle radial golden glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(212,175,55,0.16) 0%, rgba(6,78,59,0.28) 38%, rgba(1,28,19,0.98) 76%)',
        }}
      />

      {/* Hanging lanterns */}
      <HangingLantern className="absolute top-0 left-[10%] hidden sm:block opacity-90" scale={0.9} />
      <HangingLantern className="absolute top-0 right-[10%] hidden sm:block opacity-90" delayed scale={0.9} />
      <HangingLantern className="absolute top-0 left-[24%] hidden lg:block opacity-65" delayed scale={0.68} />
      <HangingLantern className="absolute top-0 right-[24%] hidden lg:block opacity-65" scale={0.68} />

      {/* Rotating geometric mandala */}
      <div className="relative flex items-center justify-center">
        <RotatingGeometricMandala size={320} className="animate-slow-spin opacity-80 sm:w-[370px] sm:h-[370px]" />
        <RotatingGeometricMandala
          size={240}
          className="animate-slow-spin-reverse absolute opacity-55 sm:w-[280px] sm:h-[280px]"
        />
        <div className="absolute flex flex-col items-center justify-center">
          <CrescentEmblem size={64} className="drop-shadow-[0_0_24px_rgba(212,175,55,0.45)]" />
        </div>
      </div>

      {/* Progressive Bismillah reveal */}
      <div className="relative z-10 mt-6 max-w-xl">
        <p
          dir="rtl"
          lang="ar"
          className={`font-arabic text-3xl sm:text-4xl md:text-[2.6rem] leading-relaxed text-[#f6e5b0] transition-all duration-1000 ${
            progress > 12 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          {WEDDING_DETAILS.bismillahArabic}
        </p>

        <p
          className={`mt-3 font-serif-luxury text-base sm:text-lg italic text-[#E8DCC5]/95 transition-all duration-1000 ${
            progress > 32 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          “In the Name of Allah, the Most Beneficent, the Most Merciful.”
        </p>

        <p
          className={`mt-5 font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase transition-opacity duration-700 ${
            progress > 48 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Preparing a Beautiful Wedding Celebration…
        </p>

        {/* Gold loading bar */}
        <div className="mx-auto mt-6 h-[2px] w-56 overflow-hidden rounded-full bg-[#D4AF37]/20">
          <div
            className="h-full bg-gradient-to-r from-[#9A782C] via-[#FFF4CC] to-[#D4AF37] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="mt-10 rounded-full border border-[#D4AF37]/35 px-5 py-2 font-display text-[11px] tracking-[0.2em] text-[#E8DCC5] uppercase transition-colors hover:border-[#D4AF37] hover:text-[#FFFDF5] focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
      >
        Skip
      </button>
    </div>
  );
}
