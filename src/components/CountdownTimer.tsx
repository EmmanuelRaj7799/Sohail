import { useEffect, useState } from 'react';
import { CeremonyInfo } from '../data/wedding';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'before' | 'arrived' | 'passed';
}

function computeCountdown(ceremony: CeremonyInfo): TimeLeft {
  const now = Date.now();
  const target = new Date(ceremony.countdownTargetIso).getTime();
  const endOfEventDay = new Date(ceremony.eventDayEndIst).getTime();

  if (now > endOfEventDay) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'passed' };
  }
  if (now >= target) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'arrived' };
  }

  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, status: 'before' };
}

interface CountdownTimerProps {
  ceremony: CeremonyInfo;
  variant: 'nikah' | 'valima';
}

export function CountdownTimer({ ceremony, variant }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeCountdown(ceremony));

  useEffect(() => {
    setTimeLeft(computeCountdown(ceremony));
    const timer = window.setInterval(() => {
      setTimeLeft(computeCountdown(ceremony));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [ceremony]);

  if (timeLeft.status === 'arrived') {
    return (
      <div className="royal-panel mx-auto max-w-2xl rounded-2xl px-8 py-10 text-center">
        <p className="font-display text-2xl sm:text-3xl gold-text">
          {variant === 'nikah'
            ? 'The Blessed Nikah Day Has Arrived!'
            : 'The Blessed Celebration Has Arrived!'}
        </p>
        <p className="mt-2 font-serif-luxury text-lg italic text-[#E8DCC5]">
          {ceremony.dayName}, {ceremony.dateDisplay} · {ceremony.timingLabel}
        </p>
      </div>
    );
  }

  if (timeLeft.status === 'passed') {
    return (
      <div className="royal-panel mx-auto max-w-2xl rounded-2xl px-8 py-10 text-center">
        <p className="font-display text-2xl sm:text-3xl gold-text">
          {variant === 'nikah'
            ? 'Alhamdulillah! A Beautiful Journey Begins.'
            : 'JazakAllahu Khairan for Being Part of Our Beautiful Celebration.'}
        </p>
        <p className="mt-2 font-serif-luxury text-lg italic text-[#E8DCC5]">
          May Allah bless the couple with everlasting love, peace, and mercy.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'Hours', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className={`relative overflow-hidden rounded-2xl border px-4 py-6 text-center transition-transform duration-300 hover:-translate-y-0.5 ${
              variant === 'valima'
                ? 'border-[#D4AF37]/55 bg-gradient-to-b from-[#064E3B]/90 to-[#012418]/95 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
                : 'border-[#D4AF37]/38 bg-gradient-to-b from-[#013220]/88 to-[#012016]/94 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
            }`}
          >
            <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#FFF4CC]/60 to-transparent" />
            <span className="block font-display text-4xl sm:text-5xl font-semibold tabular-nums gold-text">
              {unit.value}
            </span>
            <span className="mt-2 block font-display text-[11px] tracking-[0.22em] text-[#E8DCC5]/90 uppercase">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-5 text-center font-serif-luxury text-sm sm:text-base italic text-[#E8DCC5]/90">
        {variant === 'nikah'
          ? 'Countdown to the Nikah day (24th December 2026, Asia/Kolkata). Exact Maghrib timing will follow sunset.'
          : 'Countdown to 26th December 2026, 9:00 P.M. IST (Asia/Kolkata)'}
      </p>
    </div>
  );
}
