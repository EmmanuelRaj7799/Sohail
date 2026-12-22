export const WEDDING_MEDIA = {
  courtyard: '/src/assets/images/mughal_palace_courtyard_1797921280816.jpg',
  garden: '/src/assets/images/moonlit_arabian_garden_1797921280478.jpg',
  banquet: '/src/assets/images/valima_banquet_hall_1797921283107.jpg',
  lanternStillLife: '/src/assets/images/white_roses_lantern_frame_1797921282268.jpg',
} as const;

export const WEDDING_DETAILS = {
  bismillahArabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  bismillahEnglish: 'In the name of Allah, the Most Beneficent, the Most Merciful.',
  quranVerse:
    'And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy.',
  quranCitation: 'Surah Ar-Rum • Quran 30:21',
  blessingsLine: 'With the Blessings of',
  blessingsNames: 'Late Mrs. & Mr. Mohammed Ismail Sahab',
  blessingsRelation: '(Dada, Dadi)',
  invitedBy: 'Mrs. & Mr. Abdul Rahman',
  invitationPrompt: 'Solicits your gracious presence on the auspicious occasion of the',
  primaryOccasion: 'VALIMA CEREMONY',
  groomPrefix: 'of their son',
  groomName: 'Mohammed Sohail',
  bridePrefix: 'Daughter of',
  brideParent: 'Mr. Abdul Maqeem (Hazrath Baba) Sahab',
  inshaAllah: 'INSHA ALLAH',
  heroTagline: 'Two Hearts, One Beautiful Journey, Blessed by Allah.',
  coupleTagline: 'A Beautiful Bond of Love, Faith and Togetherness.',
  complimentsLabel: 'With Best Compliments From:',
  complimentsValue: 'Near & Dear',
  fromLabel: 'From:',
  fromValue: 'Mrs. & Mr. Abdul Rahman',
} as const;

export interface CeremonyInfo {
  id: 'nikah' | 'valima';
  title: string;
  subtitle: string;
  dayName: string;
  dateDisplay: string;
  hijriDate?: string;
  timingLabel: string;
  dinnerLabel: string;
  venueName: string;
  address: string;
  fullAddress: string;
  mapsUrl: string;
  /** ISO start timestamp in Asia/Kolkata (+05:30). Nikah is date-start only until Maghrib time is supplied. */
  countdownTargetIso: string;
  /** UTC end boundary for checking "after event day" state */
  eventDayStartIst: string;
  eventDayEndIst: string;
  isAllDayCalendar: boolean;
  /** Optional end duration in hours for Valima calendar export; null avoids inventing an unconfirmed end time */
  optionalEndHours: number | null;
}

export const CEREMONIES: Record<'nikah' | 'valima', CeremonyInfo> = {
  nikah: {
    id: 'nikah',
    title: 'NIKAH CEREMONY',
    subtitle: 'A Sacred Beginning',
    dayName: 'Thursday',
    dateDisplay: '24th December 2026',
    timingLabel: 'Nikah: After Maghrib',
    dinnerLabel: 'Dinner: Follows',
    venueName: 'National Palace',
    address: 'Road No. 3, Hussainipura, Karimnagar.',
    fullAddress: 'National Palace, Road No. 3, Hussainipura, Karimnagar.',
    mapsUrl: 'https://maps.app.goo.gl/SQH5VQFzWcGenyef6',
    countdownTargetIso: '2026-12-24T00:00:00+05:30',
    eventDayStartIst: '2026-12-24T00:00:00+05:30',
    eventDayEndIst: '2026-12-24T23:59:59+05:30',
    isAllDayCalendar: true,
    optionalEndHours: null,
  },
  valima: {
    id: 'valima',
    title: 'VALIMA CEREMONY',
    subtitle: 'A Celebration of Love, Happiness & Togetherness',
    dayName: 'Saturday',
    dateDisplay: '26th December 2026',
    hijriDate: '16th Rajjab-ul-Murajjab 1448 Hijri',
    timingLabel: 'Dinner: 9:00 P.M.',
    dinnerLabel: 'Saturday, 26th December 2026',
    venueName: 'Satya Bharthi Garden Function Hall',
    address: 'Alampally Road, Vikarabad.',
    fullAddress: 'Satya Bharthi Garden Function Hall, Alampally Road, Vikarabad.',
    mapsUrl: 'https://maps.app.goo.gl/enfaGYuXDtzCF2n87',
    countdownTargetIso: '2026-12-26T21:00:00+05:30',
    eventDayStartIst: '2026-12-26T21:00:00+05:30',
    eventDayEndIst: '2026-12-26T23:59:59+05:30',
    isAllDayCalendar: false,
    // Keep optional end time centrally configurable (null = do not invent confirmed end time)
    optionalEndHours: null,
  },
};

export const CHAPTER_LINKS = [
  { id: 'hero', label: 'Invitation' },
  { id: 'verse', label: 'Blessings' },
  { id: 'couple', label: 'Bride & Groom' },
  { id: 'nikah', label: 'Nikah' },
  { id: 'valima', label: 'Valima' },
  { id: 'locations', label: 'Locations' },
  { id: 'calendar', label: 'Dates' },
  { id: 'wishes', label: 'Wishes' },
] as const;

/**
 * Configure when a genuine Firebase/Supabase backend is provisioned.
 * Per invitation integrity guidelines, false confirmations are never displayed.
 */
export const BACKEND_CONFIG = {
  guestbookConfigured: false,
  rsvpConfigured: false,
} as const;
