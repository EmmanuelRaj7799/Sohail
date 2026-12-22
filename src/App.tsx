import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  QrCode,
  Utensils,
} from 'lucide-react';
import { PalaceScene } from './three/PalaceScene';
import { Preloader } from './components/Preloader';
import { PalaceDoorOpening } from './components/PalaceDoorOpening';
import { CountdownTimer } from './components/CountdownTimer';
import { VenueMapsSection } from './components/VenueMapsSection';
import { CalendarSection } from './components/CalendarSection';
import { GuestbookAndRsvp } from './components/GuestbookAndRsvp';
import { FloatingUI } from './components/FloatingUI';
import { QRCodeModal } from './components/QRCodeCard';
import {
  ArchCornerFlourish,
  CrescentEmblem,
  HangingLantern,
  IslamicStarDivider,
} from './components/Ornaments';
import { CEREMONIES, CHAPTER_LINKS, CeremonyInfo, WEDDING_DETAILS, WEDDING_MEDIA } from './data/wedding';
import { AudioMode, weddingAudio } from './utils/audio';
import { youtubeAudio } from './utils/youtubeAudio';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [showDoorOverlay, setShowDoorOverlay] = useState(true);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');

  // Audio state (muted/stopped until guest interacts)
  const [enableAudioOnOpen, setEnableAudioOnOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [audioMode, setAudioMode] = useState<AudioMode>('youtube');
  const [youtubeError, setYoutubeError] = useState(false);

  // Copy feedback & QR modal state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrCeremony, setQrCeremony] = useState<CeremonyInfo | null>(null);

  const mainRef = useRef<HTMLDivElement | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);

  // Track normalized scroll progress for the 3D camera journey
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
        setScrollProgress(pct);

        // Determine active chapter for nav highlight
        for (let i = CHAPTER_LINKS.length - 1; i >= 0; i--) {
          const el = document.getElementById(CHAPTER_LINKS[i].id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
            setActiveSection(CHAPTER_LINKS[i].id);
            break;
          }
        }
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle scroll-linked GSAP reveals once doors open
  useEffect(() => {
    if (!doorsOpen || !mainRef.current) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-chapter').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              end: 'top 52%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [doorsOpen]);

  useEffect(() => {
    youtubeAudio.setCallbacks(
      (playing) => setIsPlaying(playing),
      (err) => setYoutubeError(err),
    );
    return () => {
      weddingAudio.dispose();
      youtubeAudio.dispose();
    };
  }, []);

  const startActiveAudio = useCallback(
    async (mode: AudioMode): Promise<boolean> => {
      if (mode === 'silent') {
        weddingAudio.pause();
        youtubeAudio.pause();
        return false;
      }
      if (mode === 'youtube') {
        weddingAudio.pause();
        youtubeAudio.setVolume(volume);
        youtubeAudio.setMuted(isMuted);
        return youtubeAudio.play(ytHostRef.current);
      }
      youtubeAudio.pause();
      weddingAudio.setVolume(volume);
      weddingAudio.setMuted(isMuted);
      return weddingAudio.play(mode);
    },
    [volume, isMuted],
  );

  const handleOpenInvitation = useCallback(async () => {
    setDoorsOpen(true);
    setPetalBurstKey((k) => k + 1);
    if (enableAudioOnOpen) {
      const ok = await startActiveAudio(audioMode);
      setIsPlaying(ok);
    }
    window.setTimeout(() => setShowDoorOverlay(false), 1150);
  }, [enableAudioOnOpen, audioMode, startActiveAudio]);

  const handleSkipDoorAnimation = useCallback(() => {
    setDoorsOpen(true);
    setShowDoorOverlay(false);
  }, []);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      weddingAudio.pause();
      youtubeAudio.pause();
      setIsPlaying(false);
    } else {
      const modeToPlay = audioMode === 'silent' ? 'youtube' : audioMode;
      setAudioMode(modeToPlay);
      if (isMuted) {
        weddingAudio.setMuted(false);
        youtubeAudio.setMuted(false);
        setIsMuted(false);
      }
      const ok = await startActiveAudio(modeToPlay);
      setIsPlaying(ok);
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    weddingAudio.setMuted(next);
    youtubeAudio.setMuted(next);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    weddingAudio.setVolume(val);
    youtubeAudio.setVolume(val);
  };

  const handleModeChange = async (mode: AudioMode) => {
    setAudioMode(mode);
    weddingAudio.setMode(mode);
    if (mode === 'silent') {
      weddingAudio.pause();
      youtubeAudio.pause();
      setIsPlaying(false);
    } else {
      const ok = await startActiveAudio(mode);
      setIsPlaying(ok);
    }
  };

  const handleCopyAddress = async (ceremony: CeremonyInfo) => {
    try {
      await navigator.clipboard.writeText(ceremony.fullAddress);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ceremony.fullAddress;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(ceremony.id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const scrollToDates = () => {
    document.getElementById('calendar')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#012217] text-[#FFFDF5]">
      {/* Persistent Continuous 3D Mughal Palace Canvas */}
      <PalaceScene
        scrollProgress={scrollProgress}
        doorsOpen={doorsOpen}
        petalBurstKey={petalBurstKey}
      />

      {/* Preloader */}
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      {/* Interactive Royal Palace Doors Overlay */}
      {preloaderDone && showDoorOverlay && (
        <PalaceDoorOpening
          visible={showDoorOverlay}
          isOpening={doorsOpen}
          enableAudioOnOpen={enableAudioOnOpen}
          onToggleAudioPreference={() => setEnableAudioOnOpen((v) => !v)}
          onOpenInvitation={handleOpenInvitation}
          onSkipAnimation={handleSkipDoorAnimation}
        />
      )}

      {/* Dedicated subtle YouTube player mount (kept mounted independent of drawer so audio never drops) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-56 -left-56 h-[200px] w-[200px] opacity-[0.01]"
      >
        <div ref={ytHostRef} />
      </div>

      {/* Floating Navigation Menu & Audio Control */}
      <FloatingUI
        visible={doorsOpen}
        scrollProgress={scrollProgress}
        activeSection={activeSection}
        isPlaying={isPlaying}
        isMuted={isMuted}
        volume={volume}
        audioMode={audioMode}
        youtubeError={youtubeError}
        onTogglePlay={handleTogglePlay}
        onToggleMute={handleToggleMute}
        onVolumeChange={handleVolumeChange}
        onModeChange={handleModeChange}
      />

      {/* Main Scroll-Based Royal Wedding Story */}
      <main
        ref={mainRef}
        className={`relative z-10 transition-opacity duration-1000 ${
          doorsOpen ? 'opacity-100' : 'pointer-events-none h-screen overflow-hidden opacity-0'
        }`}
      >
        {/* Subtle readability scrim behind DOM chapters over the bright 3D palace lights */}
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(1,28,19,0.52) 0%, rgba(1,22,15,0.38) 50%, rgba(8,18,28,0.56) 100%)',
          }}
        />

        {/* === CHAPTER 1: GRAND HERO SECTION === */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col items-center justify-center px-5 pt-24 pb-16 text-center sm:px-8"
        >
          <HangingLantern className="pointer-events-none absolute top-14 left-[6%] hidden md:block opacity-85" scale={0.78} />
          <HangingLantern className="pointer-events-none absolute top-14 right-[6%] hidden md:block opacity-85" delayed scale={0.78} />

          <div className="royal-panel relative mx-auto w-full max-w-4xl overflow-hidden rounded-[2rem] px-6 py-12 sm:px-14 sm:py-16">
            {/* Subtle corner flourishes */}
            <ArchCornerFlourish className="absolute top-4 left-4" />
            <ArchCornerFlourish className="absolute top-4 right-4 -scale-x-100" />
            <ArchCornerFlourish className="absolute bottom-4 left-4 -scale-y-100" />
            <ArchCornerFlourish className="absolute right-4 bottom-4 -scale-100" />

            <CrescentEmblem size={42} className="mx-auto drop-shadow-[0_0_16px_rgba(212,175,55,0.4)]" />

            <p
              dir="rtl"
              lang="ar"
              className="mt-5 font-arabic text-3xl sm:text-4xl md:text-[2.7rem] leading-relaxed text-[#f6e5b0]"
            >
              {WEDDING_DETAILS.bismillahArabic}
            </p>

            <p className="mt-3 font-display text-xs sm:text-sm tracking-[0.26em] text-[#E8CF82] uppercase">
              The Wedding Celebration of
            </p>

            <h1 className="mt-4 font-display text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[0.04em] gold-text-embossed [text-wrap:balance]">
              {WEDDING_DETAILS.groomName}
            </h1>

            <IslamicStarDivider className="my-6" />

            <p className="font-display text-xs tracking-[0.34em] text-[#D4AF37] uppercase">
              WITH
            </p>

            <p className="mt-3 font-serif-luxury text-xl sm:text-2xl italic text-[#E8DCC5]">
              {WEDDING_DETAILS.bridePrefix}
            </p>

            <p className="mt-1 font-display text-xl sm:text-3xl tracking-[0.05em] text-[#FFFDF5] [text-wrap:balance]">
              {WEDDING_DETAILS.brideParent}
            </p>

            <p className="mt-5 font-display text-xs sm:text-sm tracking-[0.3em] text-[#E8CF82] uppercase">
              {WEDDING_DETAILS.inshaAllah}
            </p>

            <p className="mx-auto mt-6 max-w-lg font-serif-luxury text-lg sm:text-xl italic text-[#F8F3E7]/95">
              “{WEDDING_DETAILS.heroTagline}”
            </p>
          </div>

          <a
            href="#verse"
            className="mt-10 flex flex-col items-center gap-2 font-display text-[11px] tracking-[0.24em] text-[#E8CF82] uppercase transition-opacity hover:opacity-100 opacity-90"
          >
            <span>Scroll to Experience the Celebration</span>
            <ChevronDown className="h-5 w-5 animate-gentle-float text-[#D4AF37]" />
          </a>
        </section>

        {/* === CHAPTER 2: ISLAMIC OPENING & QURANIC VERSE === */}
        <section id="verse" className="reveal-chapter mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8">
          <div className="royal-panel relative mx-auto overflow-hidden mughal-arch-top rounded-b-3xl px-8 pt-20 pb-14 sm:px-14">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#D4AF37]/12 to-transparent" />
            <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl text-[#f6e5b0]">
              {WEDDING_DETAILS.bismillahArabic}
            </p>
            <p className="mt-2 font-serif-luxury text-base italic text-[#E8DCC5]/90">
              {WEDDING_DETAILS.bismillahEnglish}
            </p>

            <IslamicStarDivider className="my-8" />

            <blockquote className="mx-auto max-w-2xl font-serif-luxury text-2xl sm:text-3xl leading-relaxed italic text-[#FFFDF5]">
              “{WEDDING_DETAILS.quranVerse}”
            </blockquote>

            <p className="mt-6 font-display text-xs sm:text-sm tracking-[0.24em] text-[#D4AF37] uppercase">
              {WEDDING_DETAILS.quranCitation}
            </p>
          </div>
        </section>

        {/* === CHAPTER 3: FAMILY BLESSINGS (RESPECTFUL REMEMBRANCE) === */}
        <section className="reveal-chapter mx-auto w-full max-w-4xl px-5 py-16 text-center sm:px-8">
          <div className="ivory-panel relative mx-auto overflow-hidden rounded-3xl px-6 py-12 text-[#013220] sm:px-12">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-[#B89B5E]/40 md:col-span-5">
                <img
                  src={WEDDING_MEDIA.lanternStillLife}
                  alt="Glowing brass Arabic lantern with white roses and jasmine"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              </div>
              <div className="text-center md:col-span-7 md:text-left">
                <p className="font-display text-xs tracking-[0.24em] text-[#8f6f2b] uppercase">
                  {WEDDING_DETAILS.blessingsLine}
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#013220] [text-wrap:balance]">
                  {WEDDING_DETAILS.blessingsNames}
                </h2>
                <p className="mt-2 font-serif-luxury text-xl italic text-[#064E3B]">
                  {WEDDING_DETAILS.blessingsRelation}
                </p>
                <div className="my-5 h-px w-24 bg-[#B89B5E]/60 mx-auto md:mx-0" />
                <p className="font-serif-luxury text-base sm:text-lg text-[#013220]/85">
                  Remembered with deep love, gratitude, and heartfelt duas as their family celebrates this blessed union.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* === CHAPTER 4: ROYAL INVITATION CARD === */}
        <section className="reveal-chapter mx-auto w-full max-w-4xl px-5 py-24 text-center sm:px-8">
          <div className="royal-panel relative mx-auto rounded-[2rem] px-6 py-14 sm:px-14 sm:py-18">
            <ArchCornerFlourish className="absolute top-5 left-5" />
            <ArchCornerFlourish className="absolute top-5 right-5 -scale-x-100" />
            <ArchCornerFlourish className="absolute bottom-5 left-5 -scale-y-100" />
            <ArchCornerFlourish className="absolute right-5 bottom-5 -scale-100" />

            <p className="font-display text-xl sm:text-2xl tracking-[0.06em] text-[#FFFDF5]">
              {WEDDING_DETAILS.invitedBy}
            </p>
            <p className="mx-auto mt-3 max-w-xl font-serif-luxury text-lg sm:text-xl italic text-[#E8DCC5]">
              {WEDDING_DETAILS.invitationPrompt}
            </p>

            <h2 className="mt-6 font-display text-3xl sm:text-5xl font-semibold tracking-[0.08em] gold-text">
              {WEDDING_DETAILS.primaryOccasion}
            </h2>

            <p className="mt-4 font-serif-luxury text-lg italic text-[#E8DCC5]">
              {WEDDING_DETAILS.groomPrefix}
            </p>

            <p className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#FFFDF5]">
              {WEDDING_DETAILS.groomName}
            </p>

            <IslamicStarDivider className="my-6" />

            <p className="font-display text-xs tracking-[0.3em] text-[#D4AF37] uppercase">WITH</p>
            <p className="mt-2 font-serif-luxury text-xl italic text-[#E8DCC5]">
              {WEDDING_DETAILS.bridePrefix}
            </p>
            <p className="mt-1 font-display text-xl sm:text-3xl text-[#FFFDF5]">
              {WEDDING_DETAILS.brideParent}
            </p>

            <p className="mt-6 font-display text-xs tracking-[0.28em] text-[#E8CF82] uppercase">
              {WEDDING_DETAILS.inshaAllah}
            </p>
          </div>
        </section>

        {/* === CHAPTER 5: DEDICATED BRIDE & GROOM ARCHITECTURAL FRAMES === */}
        <section id="couple" className="reveal-chapter mx-auto w-full max-w-5xl px-5 py-20 text-center sm:px-8">
          <p className="font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase">
            Two Families United
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl gold-text [text-wrap:balance]">
            The Bride & Groom
          </h2>
          <IslamicStarDivider className="my-6" />

          <div className="mt-10 grid items-stretch gap-8 md:grid-cols-2">
            {/* Groom Frame */}
            <div className="royal-panel relative flex flex-col items-center justify-center mughal-arch-top rounded-b-3xl px-8 pt-20 pb-14 text-center">
              <CrescentEmblem size={36} className="mb-4" />
              <p className="font-display text-xs tracking-[0.26em] text-[#E8CF82] uppercase">
                The Groom
              </p>
              <h3 className="mt-4 font-display text-3xl sm:text-4xl font-semibold gold-text-embossed">
                {WEDDING_DETAILS.groomName}
              </h3>
              <p className="mt-4 font-serif-luxury text-base text-[#E8DCC5]/90">
                Son of {WEDDING_DETAILS.invitedBy}
              </p>
            </div>

            {/* Bride Frame (no invented personal name or portrait) */}
            <div className="royal-panel relative flex flex-col items-center justify-center mughal-arch-top rounded-b-3xl px-8 pt-20 pb-14 text-center">
              <CrescentEmblem size={36} className="mb-4" />
              <p className="font-display text-xs tracking-[0.26em] text-[#E8CF82] uppercase">
                The Bride
              </p>
              <p className="mt-4 font-serif-luxury text-xl italic text-[#E8DCC5]">
                {WEDDING_DETAILS.bridePrefix}
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FFFDF5] [text-wrap:balance]">
                {WEDDING_DETAILS.brideParent}
              </h3>
            </div>
          </div>

          <p className="mt-8 font-serif-luxury text-xl italic text-[#F8F3E7]/95">
            “{WEDDING_DETAILS.coupleTagline}”
          </p>
        </section>

        {/* === CHAPTER 6: NIKAH CEREMONY – SACRED BEGINNING === */}
        <section id="nikah" className="reveal-chapter mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
          <div className="royal-panel overflow-hidden rounded-[2rem]">
            <div className="relative h-64 sm:h-80">
              <img
                src={WEDDING_MEDIA.courtyard}
                alt="Royal Mughal palace courtyard illuminated for the Nikah ceremony"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#012217] via-[#012217]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-center sm:p-10">
                <p className="font-display text-xs tracking-[0.28em] text-[#E8CF82] uppercase">
                  {CEREMONIES.nikah.subtitle}
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold gold-text-embossed">
                  {CEREMONIES.nikah.title}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#011c13]/85 p-5 text-center">
                  <Calendar className="mx-auto h-5 w-5 text-[#D4AF37]" />
                  <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-[#E8CF82] uppercase">Date</p>
                  <p className="mt-1 font-display text-lg text-[#FFFDF5]">{CEREMONIES.nikah.dayName}</p>
                  <p className="font-serif-luxury text-base text-[#E8DCC5]">{CEREMONIES.nikah.dateDisplay}</p>
                </div>

                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#011c13]/85 p-5 text-center">
                  <Clock className="mx-auto h-5 w-5 text-[#D4AF37]" />
                  <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-[#E8CF82] uppercase">Nikah</p>
                  <p className="mt-1 font-display text-lg text-[#FFFDF5]">After Maghrib</p>
                  <p className="font-serif-luxury text-sm italic text-[#E8DCC5]/80">Following sunset prayer</p>
                </div>

                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#011c13]/85 p-5 text-center">
                  <Utensils className="mx-auto h-5 w-5 text-[#D4AF37]" />
                  <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-[#E8CF82] uppercase">Dinner</p>
                  <p className="mt-1 font-display text-lg text-[#FFFDF5]">Follows</p>
                  <p className="font-serif-luxury text-sm italic text-[#E8DCC5]/80">After the Nikah ceremony</p>
                </div>

                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#011c13]/85 p-5 text-center">
                  <MapPin className="mx-auto h-5 w-5 text-[#D4AF37]" />
                  <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-[#E8CF82] uppercase">Venue</p>
                  <p className="mt-1 font-display text-lg text-[#FFFDF5]">{CEREMONIES.nikah.venueName}</p>
                  <p className="font-serif-luxury text-sm text-[#E8DCC5]">{CEREMONIES.nikah.address}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={CEREMONIES.nikah.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
                >
                  <Navigation className="h-4 w-4" />
                  Get Directions
                </a>
                <a
                  href={CEREMONIES.nikah.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4 text-[#D4AF37]" />
                  Open in Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyAddress(CEREMONIES.nikah)}
                  className="btn-royal-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  {copiedId === 'nikah' ? <Check className="h-4 w-4 text-[#E8CF82]" /> : <Copy className="h-4 w-4 text-[#D4AF37]" />}
                  {copiedId === 'nikah' ? 'Copied' : 'Copy Address'}
                </button>
                <button
                  type="button"
                  onClick={scrollToDates}
                  className="btn-royal-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <Calendar className="h-4 w-4 text-[#D4AF37]" />
                  Save the Date
                </button>
                <button
                  type="button"
                  onClick={() => setQrCeremony(CEREMONIES.nikah)}
                  className="btn-royal-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <QrCode className="h-4 w-4 text-[#D4AF37]" />
                  Scan Location QR Code
                </button>
              </div>
            </div>
          </div>

          {/* Chapter 7: Nikah Countdown Timer */}
          <div className="mt-16 text-center">
            <h3 className="font-display text-2xl sm:text-3xl text-[#FFFDF5]">
              Counting Down to the Sacred Beginning
            </h3>
            <div className="mt-8">
              <CountdownTimer ceremony={CEREMONIES.nikah} variant="nikah" />
            </div>
          </div>
        </section>

        {/* === CHAPTER 8: CINEMATIC TRANSITION BETWEEN CEREMONIES === */}
        <section className="reveal-chapter relative my-10 w-full overflow-hidden">
          <div className="relative flex min-h-[460px] items-center justify-center px-6 py-24 text-center">
            <img
              src={WEDDING_MEDIA.garden}
              alt="Moonlit Arabian palace garden with glowing fountains"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#012217]/90 via-[#081C30]/55 to-[#012217]/92" />
            <div className="relative z-10 max-w-2xl">
              <IslamicStarDivider className="mb-6" />
              <p className="font-serif-luxury text-2xl sm:text-4xl italic text-[#FFFDF5] [text-wrap:balance]">
                “From a Sacred Beginning to a Joyful Celebration.”
              </p>
              <p className="mt-5 font-display text-xs sm:text-sm tracking-[0.28em] text-[#E8CF82] uppercase">
                Join Us for the Valima Celebration
              </p>
            </div>
          </div>
        </section>

        {/* === CHAPTER 9: VALIMA CEREMONY – ROYAL CELEBRATION (PRIMARY HIGHLIGHT) === */}
        <section id="valima" className="reveal-chapter mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
          <div className="royal-panel overflow-hidden rounded-[2rem] border-[#D4AF37]/60">
            <div className="relative h-72 sm:h-[26rem]">
              <img
                src={WEDDING_MEDIA.banquet}
                alt="Grand royal banquet hall illuminated with crystal chandeliers for the Valima reception"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#012217] via-[#012217]/38 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-center sm:p-12">
                <p className="font-display text-xs tracking-[0.28em] text-[#E8CF82] uppercase">
                  {CEREMONIES.valima.subtitle}
                </p>
                <h2 className="mt-2 font-display text-4xl sm:text-6xl font-semibold gold-text-embossed">
                  {CEREMONIES.valima.title}
                </h2>
                <p className="mt-2 font-display text-xs tracking-[0.3em] text-[#FFFDF5]/90 uppercase">
                  {WEDDING_DETAILS.inshaAllah}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <div className="grid gap-5 md:grid-cols-3">
                <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#011c13]/88 p-6 text-center">
                  <Calendar className="mx-auto h-6 w-6 text-[#D4AF37]" />
                  <p className="mt-3 font-display text-[11px] tracking-[0.22em] text-[#E8CF82] uppercase">Date</p>
                  <p className="mt-1 font-display text-2xl text-[#FFFDF5]">{CEREMONIES.valima.dayName}</p>
                  <p className="font-serif-luxury text-lg text-[#F8F3E7]">{CEREMONIES.valima.dateDisplay}</p>
                  <p className="mt-1 font-serif-luxury text-sm italic text-[#E8CF82]">
                    {CEREMONIES.valima.hijriDate}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#011c13]/88 p-6 text-center">
                  <Utensils className="mx-auto h-6 w-6 text-[#D4AF37]" />
                  <p className="mt-3 font-display text-[11px] tracking-[0.22em] text-[#E8CF82] uppercase">Dinner Time</p>
                  <p className="mt-2 font-display text-2xl text-[#FFFDF5]">9:00 P.M.</p>
                  <p className="mt-1 font-serif-luxury text-base italic text-[#E8DCC5]">
                    Asia/Kolkata (IST)
                  </p>
                </div>

                <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#011c13]/88 p-6 text-center">
                  <MapPin className="mx-auto h-6 w-6 text-[#D4AF37]" />
                  <p className="mt-3 font-display text-[11px] tracking-[0.22em] text-[#E8CF82] uppercase">Venue</p>
                  <p className="mt-1 font-display text-xl text-[#FFFDF5] [text-wrap:balance]">
                    {CEREMONIES.valima.venueName}
                  </p>
                  <p className="mt-1 font-serif-luxury text-base text-[#E8DCC5]">
                    {CEREMONIES.valima.address}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={CEREMONIES.valima.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 font-display text-xs font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
                >
                  <Navigation className="h-4 w-4" />
                  Get Directions
                </a>
                <a
                  href={CEREMONIES.valima.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4 text-[#D4AF37]" />
                  Open in Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyAddress(CEREMONIES.valima)}
                  className="btn-royal-outline inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  {copiedId === 'valima' ? <Check className="h-4 w-4 text-[#E8CF82]" /> : <Copy className="h-4 w-4 text-[#D4AF37]" />}
                  {copiedId === 'valima' ? 'Copied' : 'Copy Address'}
                </button>
                <button
                  type="button"
                  onClick={scrollToDates}
                  className="btn-royal-outline inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <Calendar className="h-4 w-4 text-[#D4AF37]" />
                  Save the Date
                </button>
                <button
                  type="button"
                  onClick={() => setQrCeremony(CEREMONIES.valima)}
                  className="btn-royal-outline inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <QrCode className="h-4 w-4 text-[#D4AF37]" />
                  Scan Location QR Code
                </button>
              </div>
            </div>
          </div>

          {/* Chapter 10: Valima Live Countdown Timer */}
          <div className="mt-16 text-center">
            <h3 className="font-display text-2xl sm:text-3xl gold-text">
              Counting Down to the Royal Celebration
            </h3>
            <div className="mt-8">
              <CountdownTimer ceremony={CEREMONIES.valima} variant="valima" />
            </div>
          </div>
        </section>

        {/* === CHAPTER 11: INTERACTIVE VENUE LOCATIONS & QR === */}
        <div className="reveal-chapter">
          <VenueMapsSection />
        </div>

        {/* === CHAPTER 12: SAVE THE DATE CALENDAR INTEGRATION === */}
        <div className="reveal-chapter">
          <CalendarSection />
        </div>

        {/* === CHAPTER 13 & 14: WISHES, DUAS & OPTIONAL RSVP === */}
        <div className="reveal-chapter">
          <GuestbookAndRsvp />
        </div>

        {/* === GRACEFUL ROYAL FOOTER === */}
        <footer className="relative border-t border-[#D4AF37]/25 bg-[#011c13]/92 px-6 py-16 text-center">
          <div className="mx-auto max-w-2xl">
            <CrescentEmblem size={36} className="mx-auto mb-5" />
            <p className="font-display text-xs tracking-[0.24em] text-[#D4AF37] uppercase">
              {WEDDING_DETAILS.complimentsLabel}
            </p>
            <p className="mt-2 font-serif-luxury text-2xl text-[#FFFDF5]">
              {WEDDING_DETAILS.complimentsValue}
            </p>

            <IslamicStarDivider className="my-7" />

            <p className="font-display text-xs tracking-[0.24em] text-[#E8CF82] uppercase">
              {WEDDING_DETAILS.fromLabel}
            </p>
            <p className="mt-2 font-display text-2xl sm:text-3xl gold-text">
              {WEDDING_DETAILS.fromValue}
            </p>

            <p dir="rtl" lang="ar" className="mt-8 font-arabic text-xl text-[#f6e5b0]/90">
              {WEDDING_DETAILS.bismillahArabic}
            </p>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-royal-outline mt-8 inline-flex min-h-[42px] items-center gap-2 rounded-full px-6 py-2 font-display text-[11px] tracking-[0.18em] uppercase"
            >
              <ArrowUp className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              Back to Top
            </button>
          </div>
        </footer>
      </main>

      {/* Scannable QR Modal */}
      <QRCodeModal
        open={qrCeremony !== null}
        title={qrCeremony?.venueName ?? ''}
        address={qrCeremony?.address ?? ''}
        mapsUrl={qrCeremony?.mapsUrl ?? ''}
        onClose={() => setQrCeremony(null)}
      />
    </div>
  );
}
