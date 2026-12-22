import { FormEvent, useState } from 'react';
import { Heart, Info, Send } from 'lucide-react';
import { BACKEND_CONFIG } from '../data/wedding';
import { IslamicStarDivider } from './Ornaments';

export function GuestbookAndRsvp() {
  // Wishes & Duas state
  const [guestName, setGuestName] = useState('');
  const [wishText, setWishText] = useState('');
  const [duaText, setDuaText] = useState('');
  const [wishFeedback, setWishFeedback] = useState<{ type: 'error' | 'unconfigured'; text: string } | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState('');
  const [guestsCount, setGuestsCount] = useState('1');
  const [attendance, setAttendance] = useState<'both' | 'nikah' | 'valima' | 'unable'>('both');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpFeedback, setRsvpFeedback] = useState<{ type: 'error' | 'unconfigured'; text: string } | null>(null);

  const handleWishSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || (!wishText.trim() && !duaText.trim())) {
      setWishFeedback({
        type: 'error',
        text: 'Please enter your name along with your wedding wishes or dua.',
      });
      return;
    }
    if (!BACKEND_CONFIG.guestbookConfigured) {
      setWishFeedback({
        type: 'unconfigured',
        text: 'Online submissions are not yet active because a secure database backend has not been connected by the hosts. Your message was not stored.',
      });
    }
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpFeedback({
        type: 'error',
        text: 'Please enter your full name to continue.',
      });
      return;
    }
    if (!BACKEND_CONFIG.rsvpConfigured) {
      setRsvpFeedback({
        type: 'unconfigured',
        text: 'Online RSVP is awaiting host backend setup. No response has been recorded yet.',
      });
    }
  };

  return (
    <div id="wishes" className="mx-auto w-full max-w-6xl space-y-24 px-5 py-24 sm:px-8">
      {/* Section 18: Share Your Wishes & Duas */}
      <section>
        <div className="text-center">
          <p className="font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase">
            Digital Guestbook
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl gold-text [text-wrap:balance]">
            Share Your Wishes & Duas
          </h2>
          <IslamicStarDivider className="my-6" />
          <p className="mx-auto max-w-xl font-serif-luxury text-lg italic text-[#E8DCC5]/95">
            Your presence, blessings and heartfelt duas will make our celebration even more special.
          </p>
        </div>

        <form onSubmit={handleWishSubmit} className="royal-panel mx-auto mt-10 max-w-2xl rounded-3xl p-7 sm:p-10">
          <div className="space-y-5">
            <div>
              <label htmlFor="guest-name" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                Guest Name
              </label>
              <input
                id="guest-name"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setWishFeedback(null);
                }}
                maxLength={100}
                placeholder="Enter your full name"
                className="mt-2 w-full rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg text-[#FFFDF5] placeholder:text-[#E8DCC5]/45 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="wedding-wish" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                Wedding Wishes
              </label>
              <textarea
                id="wedding-wish"
                rows={3}
                value={wishText}
                onChange={(e) => {
                  setWishText(e.target.value);
                  setWishFeedback(null);
                }}
                maxLength={500}
                placeholder="Share your warm wishes for Mohammed Sohail and family"
                className="mt-2 w-full resize-none rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg text-[#FFFDF5] placeholder:text-[#E8DCC5]/45 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="wedding-dua" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                Blessings or Dua
              </label>
              <textarea
                id="wedding-dua"
                rows={2}
                value={duaText}
                onChange={(e) => {
                  setDuaText(e.target.value);
                  setWishFeedback(null);
                }}
                maxLength={400}
                placeholder="Write a heartfelt prayer or blessing"
                className="mt-2 w-full resize-none rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg text-[#FFFDF5] placeholder:text-[#E8DCC5]/45 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {wishFeedback && (
              <div
                role="status"
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 font-serif-luxury text-base ${
                  wishFeedback.type === 'error'
                    ? 'border-amber-400/50 bg-amber-950/40 text-amber-100'
                    : 'border-[#D4AF37]/45 bg-[#064E3B]/45 text-[#F8F3E7]'
                }`}
              >
                <Info className="mt-1 h-4 w-4 shrink-0 text-[#E8CF82]" />
                <span>{wishFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-royal-gold inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-8 py-3 font-display text-xs font-semibold tracking-[0.2em] uppercase"
            >
              <Heart className="h-4 w-4" />
              Send Your Blessings
            </button>

            <p className="text-center font-serif-luxury text-sm italic text-[#E8DCC5]/75">
              Guest wishes are moderated before public display once the hosts connect online storage.
            </p>
          </div>
        </form>
      </section>

      {/* Section 19: Optional RSVP Section */}
      <section id="rsvp">
        <div className="text-center">
          <p className="font-display text-xs tracking-[0.26em] text-[#D4AF37] uppercase">
            Kindly Respond
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl gold-text [text-wrap:balance]">
            Your Presence Will Complete Our Celebration
          </h2>
          <IslamicStarDivider className="my-6" />
        </div>

        <form onSubmit={handleRsvpSubmit} className="royal-panel mx-auto mt-10 max-w-2xl rounded-3xl p-7 sm:p-10">
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="rsvp-name" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                  Full Name
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={rsvpName}
                  onChange={(e) => {
                    setRsvpName(e.target.value);
                    setRsvpFeedback(null);
                  }}
                  maxLength={100}
                  placeholder="Enter your full name"
                  className="mt-2 w-full rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg text-[#FFFDF5] placeholder:text-[#E8DCC5]/45 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="rsvp-guests" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                  Number of Guests
                </label>
                <input
                  id="rsvp-guests"
                  type="number"
                  min={1}
                  max={20}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg tabular-nums text-[#FFFDF5] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                Ceremony Attendance
              </span>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {[
                  { id: 'both', label: 'Attending Both Ceremonies' },
                  { id: 'nikah', label: 'Attending Nikah' },
                  { id: 'valima', label: 'Attending Valima' },
                  { id: 'unable', label: 'Unable to Attend' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAttendance(opt.id as typeof attendance);
                      setRsvpFeedback(null);
                    }}
                    className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left font-serif-luxury text-base transition-colors ${
                      attendance === opt.id
                        ? 'border-[#D4AF37] bg-[#064E3B]/75 text-[#FFFDF5]'
                        : 'border-[#D4AF37]/25 bg-[#011c13]/65 text-[#E8DCC5] hover:border-[#D4AF37]/55'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="rsvp-message" className="block font-display text-xs tracking-[0.18em] text-[#E8CF82] uppercase">
                Optional Message
              </label>
              <textarea
                id="rsvp-message"
                rows={2}
                value={rsvpNote}
                onChange={(e) => setRsvpNote(e.target.value)}
                maxLength={300}
                placeholder="Any note for the hosts"
                className="mt-2 w-full resize-none rounded-xl border border-[#D4AF37]/35 bg-[#011c13]/85 px-4 py-3 font-serif-luxury text-lg text-[#FFFDF5] placeholder:text-[#E8DCC5]/45 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {rsvpFeedback && (
              <div
                role="status"
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 font-serif-luxury text-base ${
                  rsvpFeedback.type === 'error'
                    ? 'border-amber-400/50 bg-amber-950/40 text-amber-100'
                    : 'border-[#D4AF37]/45 bg-[#064E3B]/45 text-[#F8F3E7]'
                }`}
              >
                <Info className="mt-1 h-4 w-4 shrink-0 text-[#E8CF82]" />
                <span>{rsvpFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-royal-gold inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-8 py-3 font-display text-xs font-semibold tracking-[0.2em] uppercase"
            >
              <Send className="h-4 w-4" />
              Confirm My Presence
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
