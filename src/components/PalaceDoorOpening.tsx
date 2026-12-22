import { Volume2, VolumeX } from 'lucide-react';
import { IslamicStarDivider } from './Ornaments';

interface PalaceDoorOpeningProps {
  visible: boolean;
  isOpening: boolean;
  enableAudioOnOpen: boolean;
  onToggleAudioPreference: () => void;
  onOpenInvitation: () => void;
  onSkipAnimation: () => void;
}

export function PalaceDoorOpening({
  visible,
  isOpening,
  enableAudioOnOpen,
  onToggleAudioPreference,
  onOpenInvitation,
  onSkipAnimation,
}: PalaceDoorOpeningProps) {
  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center transition-all duration-1000 ${
        isOpening ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Measured scrim so white/gold typography always stays ultra-legible over the 3D royal doors */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(1,26,18,0.52) 0%, rgba(1,26,18,0.22) 55%, rgba(1,20,14,0.56) 100%)',
        }}
      />

      <div className="relative z-10 flex max-w-xl flex-col items-center">
        <p className="font-display text-xs sm:text-sm tracking-[0.28em] text-[#E8CF82] uppercase drop-shadow">
          You Are Cordially Invited
        </p>

        <IslamicStarDivider className="my-5" />

        <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[0.06em] text-[#FFFDF5] drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)] [text-wrap:balance]">
          A Beautiful Beginning,
          <span className="mt-2 block gold-text-embossed">Insha Allah</span>
        </h1>

        <p className="mt-5 font-serif-luxury text-lg sm:text-xl italic text-[#F8F3E7]/95 drop-shadow">
          Enter the royal palace courtyard to celebrate the wedding of Mohammed Sohail.
        </p>

        <button
          type="button"
          onClick={onOpenInvitation}
          className="btn-royal-gold mt-8 inline-flex min-h-[48px] items-center justify-center rounded-full px-10 py-3.5 font-display text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF5D1] whitespace-nowrap"
        >
          Open Invitation
        </button>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onToggleAudioPreference}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#012217]/75 px-4 py-1.5 font-serif-luxury text-sm text-[#E8DCC5] transition-colors hover:border-[#D4AF37] hover:text-[#FFFDF5] whitespace-nowrap"
          >
            {enableAudioOnOpen ? (
              <Volume2 className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#B89B5E]" aria-hidden="true" />
            )}
            <span>{enableAudioOnOpen ? 'Background Song On' : 'Silent Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onSkipAnimation}
            className="min-h-[40px] px-4 py-1.5 font-display text-[11px] tracking-[0.18em] text-[#E8DCC5]/90 uppercase underline-offset-4 transition-colors hover:text-[#FFFDF5] hover:underline whitespace-nowrap"
          >
            Skip Animation
          </button>
        </div>
      </div>
    </div>
  );
}
