import { useState } from 'react';
import { ArrowUp, ExternalLink, Menu, Pause, Play, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { CHAPTER_LINKS } from '../data/wedding';
import { AudioMode } from '../utils/audio';
import { YOUTUBE_SONG_URL } from '../utils/youtubeAudio';

interface FloatingUIProps {
  visible: boolean;
  scrollProgress: number;
  activeSection: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  audioMode: AudioMode;
  youtubeError?: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  onModeChange: (mode: AudioMode) => void;
}

export function FloatingUI({
  visible,
  scrollProgress,
  activeSection,
  isPlaying,
  isMuted,
  volume,
  audioMode,
  youtubeError = false,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onModeChange,
}: FloatingUIProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [audioExpanded, setAudioExpanded] = useState(false);

  if (!visible) return null;

  const jumpTo = (id: string) => {
    setNavOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Sleek single-line top progress bar */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-40 h-[2px] bg-[#012217]/50">
        <div
          className="h-full bg-gradient-to-r from-[#9A782C] via-[#FFF4CC] to-[#D4AF37] transition-[width] duration-150"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      {/* Top navigation header (clean 3-zone contract) */}
      <header className="fixed top-2 right-3 left-3 z-40 mx-auto flex max-w-6xl items-center justify-between gap-6 rounded-full border border-[#D4AF37]/30 bg-[#012217]/88 px-5 py-2.5 shadow-[0_12px_35px_rgba(0,0,0,0.45)]">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            jumpTo('hero');
          }}
          className="font-display text-sm sm:text-base tracking-[0.12em] gold-text whitespace-nowrap shrink-0"
        >
          Mohammed Sohail
        </a>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Invitation sections">
          {CHAPTER_LINKS.slice(0, 5).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => jumpTo(link.id)}
              className={`font-display text-[11px] tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                activeSection === link.id
                  ? 'text-[#E8CF82] underline underline-offset-8 decoration-[#D4AF37]'
                  : 'text-[#E8DCC5]/85 hover:text-[#FFFDF5]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => jumpTo('locations')}
            className="btn-royal-gold hidden sm:inline-flex min-h-[36px] items-center rounded-full px-4 py-1.5 font-display text-[11px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap shrink-0"
          >
            Venues
          </button>
          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            aria-label={navOpen ? 'Close menu' : 'Open chapter menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/35 text-[#E8CF82] transition-colors hover:border-[#D4AF37] lg:hidden"
          >
            {navOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {navOpen && (
        <div
          className="fixed inset-0 z-40 flex items-start justify-end bg-[#011810]/80 pt-16 pr-4"
          onClick={() => setNavOpen(false)}
        >
          <nav
            className="royal-panel flex w-64 flex-col gap-1 rounded-2xl p-3"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile chapters"
          >
            {CHAPTER_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => jumpTo(link.id)}
                className={`min-h-[42px] rounded-xl px-4 py-2 text-left font-display text-xs tracking-[0.16em] uppercase transition-colors ${
                  activeSection === link.id
                    ? 'bg-[#064E3B] text-[#FFFDF5]'
                    : 'text-[#E8DCC5] hover:bg-[#064E3B]/50 hover:text-[#FFFDF5]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Floating Back to Top button (bottom-left, appears after scrolling) */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed bottom-4 left-4 z-40 inline-flex h-11 items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#012217]/90 px-4 font-display text-[11px] tracking-[0.16em] text-[#E8CF82] uppercase shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#064E3B]/90 hover:text-[#FFFDF5] focus-visible:outline-2 focus-visible:outline-[#D4AF37] whitespace-nowrap ${
          scrollProgress > 0.06
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
        <span className="hidden sm:inline">Back to Top</span>
      </button>

      {/* Compact Floating Audio Control (bottom-right) */}
      <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2">
        {audioExpanded && (
          <div className="royal-panel w-68 rounded-2xl p-4">
            <p className="font-display text-[11px] tracking-[0.2em] text-[#D4AF37] uppercase">
              Audio Experience
            </p>
            <div className="mt-3 space-y-1.5">
              {(
                [
                  { id: 'youtube', label: 'Selected Wedding Song' },
                  { id: 'instrumental', label: 'Gentle Oud & Strings' },
                  { id: 'ambience', label: 'Soft Palace Ambience' },
                  { id: 'silent', label: 'Silent Experience' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange(m.id)}
                  className={`flex min-h-[36px] w-full items-center rounded-lg px-3 py-1.5 text-left font-serif-luxury text-sm transition-colors ${
                    audioMode === m.id
                      ? 'bg-[#064E3B] text-[#FFFDF5] border border-[#D4AF37]/50'
                      : 'text-[#E8DCC5] hover:bg-[#064E3B]/45'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {audioMode === 'youtube' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#D4AF37]/15 pt-2.5">
                <span className="font-serif-luxury text-xs italic text-[#E8DCC5]/85">
                  {youtubeError ? 'Embed blocked by browser.' : 'Playing via YouTube'}
                </span>
                <a
                  href={YOUTUBE_SONG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-display text-[10px] tracking-[0.14em] text-[#E8CF82] uppercase hover:underline whitespace-nowrap"
                >
                  Open
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            <div className="mt-3 border-t border-[#D4AF37]/20 pt-3">
              <div className="flex items-center justify-between text-xs text-[#E8DCC5]">
                <span>Volume</span>
                <span className="tabular-nums">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="Background audio volume"
                className="mt-1.5 w-full accent-[#D4AF37]"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#012217]/90 px-2 py-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause background audio' : 'Play background audio'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#E8CF82] transition-colors hover:bg-[#D4AF37]/30"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8DCC5] transition-colors hover:text-[#FFFDF5]"
          >
            {isMuted || audioMode === 'silent' ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setAudioExpanded((v) => !v)}
            aria-label="Audio settings"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8DCC5] transition-colors hover:text-[#FFFDF5]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
