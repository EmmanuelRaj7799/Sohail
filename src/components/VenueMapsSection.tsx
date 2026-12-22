import { useState } from 'react';
import { Check, Copy, ExternalLink, Link2, MapPin, Navigation, QrCode } from 'lucide-react';
import { CEREMONIES, WEDDING_MEDIA } from '../data/wedding';
import { QRCodeImage } from './QRCodeCard';
import { IslamicStarDivider } from './Ornaments';

export function VenueMapsSection() {
  const [activeVenue, setActiveVenue] = useState<'nikah' | 'valima'>('valima');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const venue = CEREMONIES[activeVenue];
  const heroImage = activeVenue === 'nikah' ? WEDDING_MEDIA.courtyard : WEDDING_MEDIA.banquet;

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <section id="locations" className="relative mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
      <div className="text-center">
        <p className="font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase">
          Ceremony Venues
        </p>
        <h2 className="mt-3 font-display text-3xl sm:text-5xl gold-text [text-wrap:balance]">
          Find Your Way to the Celebration
        </h2>
        <IslamicStarDivider className="my-6" />
        <p className="mx-auto max-w-2xl font-serif-luxury text-lg text-[#E8DCC5]/95">
          Select a ceremony below for verified directions, venue address, and a scannable location QR code.
        </p>
      </div>

      {/* Interactive venue selector */}
      <div className="mx-auto mt-10 flex w-full max-w-md items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#012217]/85 p-1.5">
        {(['nikah', 'valima'] as const).map((key) => {
          const isActive = activeVenue === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveVenue(key)}
              className={`flex-1 min-h-[42px] rounded-full px-5 py-2 font-display text-xs tracking-[0.18em] uppercase transition-all whitespace-nowrap ${
                isActive
                  ? 'btn-royal-gold font-semibold'
                  : 'text-[#E8DCC5] hover:text-[#FFFDF5]'
              }`}
            >
              {key === 'nikah' ? 'Nikah Venue' : 'Valima Venue'}
            </button>
          );
        })}
      </div>

      {/* Selected venue showcase */}
      <div className="royal-panel mt-10 overflow-hidden rounded-3xl">
        <div className="grid items-stretch lg:grid-cols-12">
          {/* Framed venue visual with direct Google Maps navigation (zero invented coordinates) */}
          <div className="relative min-h-[300px] lg:col-span-7">
            <img
              src={heroImage}
              alt={`${venue.venueName} atmosphere`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#011d14]/95 via-[#011d14]/45 to-[#011d14]/20" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#012217]/90 text-[#D4AF37]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-xs tracking-[0.2em] text-[#E8CF82] uppercase">
                    {venue.title} · {venue.dateDisplay}
                  </p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[#FFFDF5]">
                    {venue.venueName}
                  </h3>
                  <p className="mt-1 font-serif-luxury text-lg text-[#F8F3E7]/95">
                    {venue.address}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-gold inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
                >
                  <Navigation className="h-4 w-4" />
                  Get Directions
                </a>
                <a
                  href={venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* Copy actions & scannable QR code */}
          <div className="flex flex-col justify-between gap-8 border-t border-[#D4AF37]/25 p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div>
              <p className="font-display text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
                Scan or Share Location
              </p>
              <div className="mt-5 flex justify-center lg:justify-start">
                <QRCodeImage url={venue.mapsUrl} size={172} label={venue.venueName} />
              </div>
              <p className="mt-3 font-serif-luxury text-sm italic text-[#E8DCC5]/85">
                Point your phone camera at this QR code to open the exact destination in Google Maps.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={() => copyText(venue.fullAddress, `${venue.id}-addr`)}
                className="btn-royal-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase"
              >
                {copiedKey === `${venue.id}-addr` ? (
                  <>
                    <Check className="h-4 w-4 text-[#E8CF82]" />
                    Address Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#D4AF37]" />
                    Copy Address
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => copyText(venue.mapsUrl, `${venue.id}-link`)}
                className="btn-royal-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] uppercase"
              >
                {copiedKey === `${venue.id}-link` ? (
                  <>
                    <Check className="h-4 w-4 text-[#E8CF82]" />
                    Location Link Copied
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4 text-[#D4AF37]" />
                    Copy Location Link
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick dual overview row beneath selector */}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {(['nikah', 'valima'] as const).map((key) => {
          const c = CEREMONIES[key];
          return (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#012418]/80 p-6 transition-colors hover:border-[#D4AF37]/60"
            >
              <div>
                <p className="font-display text-xs tracking-[0.2em] text-[#D4AF37] uppercase">
                  {c.title}
                </p>
                <h4 className="mt-1.5 font-display text-xl text-[#FFFDF5]">{c.venueName}</h4>
                <p className="mt-1 font-serif-luxury text-base text-[#E8DCC5]/90">{c.address}</p>
                <p className="mt-2 font-serif-luxury text-sm text-[#E8CF82]">
                  {c.dayName}, {c.dateDisplay} · {c.timingLabel}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={c.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 font-display text-xs tracking-[0.16em] text-[#E8CF82] uppercase underline-offset-4 hover:underline"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Open Map
                </a>
                <span aria-hidden="true" className="text-[#D4AF37]/40">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setActiveVenue(key)}
                  className="min-h-[40px] font-display text-xs tracking-[0.16em] text-[#F8F3E7] uppercase underline-offset-4 hover:underline"
                >
                  View QR Code
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
