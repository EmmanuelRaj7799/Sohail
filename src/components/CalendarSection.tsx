import { Calendar, Download, ExternalLink } from 'lucide-react';
import { CEREMONIES } from '../data/wedding';
import { downloadIcsFile, getGoogleCalendarUrl, getOutlookCalendarUrl } from '../utils/calendar';
import { IslamicStarDivider } from './Ornaments';

export function CalendarSection() {
  const ceremonies = [CEREMONIES.nikah, CEREMONIES.valima];

  return (
    <section id="calendar" className="relative mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
      <div className="text-center">
        <p className="font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase">
          Mark Your Calendar
        </p>
        <h2 className="mt-3 font-display text-3xl sm:text-5xl gold-text [text-wrap:balance]">
          Save These Beautiful Dates
        </h2>
        <IslamicStarDivider className="my-6" />
        <p className="mx-auto max-w-xl font-serif-luxury text-lg text-[#E8DCC5]/95">
          Add the Nikah and Valima ceremonies directly to your preferred calendar so you never miss a moment.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {ceremonies.map((ceremony) => (
          <div key={ceremony.id} className="royal-panel flex flex-col justify-between rounded-3xl p-7 sm:p-9">
            <div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-[#D4AF37]" />
                <p className="font-display text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
                  {ceremony.title}
                </p>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl text-[#FFFDF5]">
                {ceremony.dayName}, {ceremony.dateDisplay}
              </h3>
              {ceremony.hijriDate && (
                <p className="mt-1 font-serif-luxury text-base italic text-[#E8CF82]">
                  {ceremony.hijriDate}
                </p>
              )}
              <p className="mt-3 font-serif-luxury text-lg text-[#F8F3E7]">
                {ceremony.timingLabel}
                {ceremony.id === 'nikah' ? ` · ${ceremony.dinnerLabel}` : ''}
              </p>
              <p className="mt-1 font-serif-luxury text-base text-[#E8DCC5]/85">
                {ceremony.fullAddress}
              </p>
              {ceremony.id === 'nikah' && (
                <p className="mt-3 font-serif-luxury text-sm italic text-[#E8CF82]/85">
                  Saved as an all-day entry until the exact Maghrib prayer time is confirmed.
                </p>
              )}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a
                href={getGoogleCalendarUrl(ceremony)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-gold inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap"
              >
                Google Calendar
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <a
                href={getOutlookCalendarUrl(ceremony)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] tracking-[0.14em] uppercase whitespace-nowrap"
              >
                Outlook Calendar
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => downloadIcsFile(ceremony)}
                className="btn-royal-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] tracking-[0.14em] uppercase whitespace-nowrap"
              >
                Apple Calendar
                <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
              </button>

              <button
                type="button"
                onClick={() => downloadIcsFile(ceremony)}
                className="btn-royal-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] tracking-[0.14em] uppercase whitespace-nowrap"
              >
                Download ICS
                <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
