import { CeremonyInfo, WEDDING_DETAILS } from '../data/wedding';

function buildDescription(ceremony: CeremonyInfo): string {
  const lines = [
    WEDDING_DETAILS.bismillahEnglish,
    '',
    `${ceremony.title} of ${WEDDING_DETAILS.groomName}`,
    `with ${WEDDING_DETAILS.bridePrefix} ${WEDDING_DETAILS.brideParent}`,
    `Invited by ${WEDDING_DETAILS.invitedBy}`,
    '',
    `Date: ${ceremony.dayName}, ${ceremony.dateDisplay}`,
  ];
  if (ceremony.hijriDate) {
    lines.push(`Hijri Date: ${ceremony.hijriDate}`);
  }
  lines.push(ceremony.timingLabel);
  if (ceremony.id === 'nikah') {
    lines.push(ceremony.dinnerLabel);
  }
  lines.push(`Venue: ${ceremony.fullAddress}`);
  lines.push(`Google Maps: ${ceremony.mapsUrl}`);
  lines.push('', WEDDING_DETAILS.inshaAllah);
  return lines.join('\n');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toUtcIcsDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`
  );
}

export function getGoogleCalendarUrl(ceremony: CeremonyInfo): string {
  const title = `${ceremony.title === 'NIKAH CEREMONY' ? 'Nikah Ceremony' : 'Valima Ceremony'} — ${WEDDING_DETAILS.groomName}`;
  const description = buildDescription(ceremony);
  const location = ceremony.fullAddress;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    details: description,
    location,
    ctz: 'Asia/Kolkata',
  });

  if (ceremony.isAllDayCalendar) {
    // All-day entry for Dec 24, 2026 (end date is exclusive in Google Calendar)
    params.set('dates', '20261224/20261225');
  } else {
    // Confirmed start time: 26 Dec 2026 9:00 PM IST (15:30 UTC).
    // Do not invent a confirmed end time; omit end if optionalEndHours is null.
    const start = new Date(ceremony.countdownTargetIso);
    const startStr = toUtcIcsDateTime(start);
    const endMs =
      ceremony.optionalEndHours != null
        ? start.getTime() + ceremony.optionalEndHours * 60 * 60 * 1000
        : start.getTime();
    params.set('dates', `${startStr}/${toUtcIcsDateTime(new Date(endMs))}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getOutlookCalendarUrl(ceremony: CeremonyInfo): string {
  const title = `${ceremony.title === 'NIKAH CEREMONY' ? 'Nikah Ceremony' : 'Valima Ceremony'} — ${WEDDING_DETAILS.groomName}`;
  const body = buildDescription(ceremony);

  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    body,
    location: ceremony.fullAddress,
  });

  if (ceremony.isAllDayCalendar) {
    params.set('allday', 'true');
    params.set('startdt', '2026-12-24');
    params.set('enddt', '2026-12-25');
  } else {
    const start = new Date(ceremony.countdownTargetIso);
    params.set('startdt', start.toISOString());
    if (ceremony.optionalEndHours != null) {
      params.set(
        'enddt',
        new Date(start.getTime() + ceremony.optionalEndHours * 3600 * 1000).toISOString(),
      );
    } else {
      params.set('enddt', start.toISOString());
    }
  }

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function generateIcsContent(ceremony: CeremonyInfo): string {
  const title = `${ceremony.title === 'NIKAH CEREMONY' ? 'Nikah Ceremony' : 'Valima Ceremony'} — ${WEDDING_DETAILS.groomName}`;
  const description = buildDescription(ceremony);
  const nowStamp = toUtcIcsDateTime(new Date());
  const uid = `${ceremony.id}-mohammed-sohail-2026@royal-wedding-invitation`;

  const timeLines: string[] = [];
  if (ceremony.isAllDayCalendar) {
    timeLines.push('DTSTART;VALUE=DATE:20261224');
    timeLines.push('DTEND;VALUE=DATE:20261225');
  } else {
    const start = new Date(ceremony.countdownTargetIso);
    timeLines.push(`DTSTART:${toUtcIcsDateTime(start)}`);
    if (ceremony.optionalEndHours != null) {
      timeLines.push(
        `DTEND:${toUtcIcsDateTime(new Date(start.getTime() + ceremony.optionalEndHours * 3600 * 1000))}`,
      );
    }
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mohammed Sohail Wedding//Royal Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    ...timeLines,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(ceremony.fullAddress)}`,
    `URL:${ceremony.mapsUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(ceremony: CeremonyInfo): void {
  const content = generateIcsContent(ceremony);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${ceremony.id}-mohammed-sohail-2026.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
