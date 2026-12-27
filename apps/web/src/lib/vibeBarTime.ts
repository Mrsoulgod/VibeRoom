export interface VibeBarScheduleInfo {
  isOpenNow: boolean;
  minutesRemaining: number;
  countdownText: string;
  localZoneName: string;
  localStartFormatted: string;
  localEndFormatted: string;
  usWindowFormatted: string;
  worldTimes: { city: string; window: string }[];
}

function getZoneParts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map: Record<string, number> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }
  return {
    year: map.year ?? date.getUTCFullYear(),
    month: map.month ?? date.getUTCMonth() + 1,
    day: map.day ?? date.getUTCDate(),
    hour: map.hour ?? 0,
    minute: map.minute ?? 0,
    second: map.second ?? 0,
  };
}

/**
 * Resolves exact UTC Date matching HH:00:00 on (year, month, day) in America/New_York,
 * automatically accounting for EST (-5) vs EDT (-4).
 */
function easternWallTimeToUtc(year: number, month: number, day: number, targetHour: number): Date {
  for (const offsetHours of [4, 5]) {
    const candidate = new Date(Date.UTC(year, month - 1, day, targetHour + offsetHours, 0, 0));
    const check = getZoneParts(candidate, 'America/New_York');
    if (check.year === year && check.month === month && check.day === day && check.hour === targetHour) {
      return candidate;
    }
  }
  return new Date(Date.UTC(year, month - 1, day, targetHour + 5, 0, 0));
}

function formatClock(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatTzShort(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat(undefined, {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(date);
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? 'Local';
}

export function getVibeBarSchedule(now: Date = new Date()): VibeBarScheduleInfo {
  const etParts = getZoneParts(now, 'America/New_York');
  let openUtc = easternWallTimeToUtc(etParts.year, etParts.month, etParts.day, 13); // 1:00 PM ET
  let closeUtc = new Date(openUtc.getTime() + 60 * 60 * 1000); // 2:00 PM ET

  const isOpenNow = now >= openUtc && now < closeUtc;
  let targetCountdownMs = 0;

  if (isOpenNow) {
    targetCountdownMs = closeUtc.getTime() - now.getTime();
  } else {
    if (now >= closeUtc) {
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const tomParts = getZoneParts(tomorrow, 'America/New_York');
      openUtc = easternWallTimeToUtc(tomParts.year, tomParts.month, tomParts.day, 13);
      closeUtc = new Date(openUtc.getTime() + 60 * 60 * 1000);
    }
    targetCountdownMs = Math.max(0, openUtc.getTime() - now.getTime());
  }

  const totalSec = Math.floor(targetCountdownMs / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const countdownText = isOpenNow
    ? `${pad(mins)}m ${pad(secs)}s left today`
    : `${hrs}h ${pad(mins)}m ${pad(secs)}s`;

  const resolvedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  const localAbbr = formatTzShort(openUtc);
  const localStartFormatted = formatClock(openUtc);
  const localEndFormatted = `${formatClock(closeUtc)} ${localAbbr}`;

  const cities = [
    { city: 'New York (Anchor)', tz: 'America/New_York' },
    { city: 'San Francisco', tz: 'America/Los_Angeles' },
    { city: 'London', tz: 'Europe/London' },
    { city: 'Berlin', tz: 'Europe/Berlin' },
    { city: 'India', tz: 'Asia/Kolkata' },
    { city: 'Tokyo', tz: 'Asia/Tokyo' },
  ];

  const worldTimes = cities.map((c) => ({
    city: c.city,
    window: `${formatClock(openUtc, c.tz)} – ${formatClock(closeUtc, c.tz)} ${formatTzShort(openUtc, c.tz)}`,
  }));

  return {
    isOpenNow,
    minutesRemaining: isOpenNow ? Math.max(1, Math.ceil((closeUtc.getTime() - now.getTime()) / 60000)) : 0,
    countdownText,
    localZoneName: resolvedTz,
    localStartFormatted,
    localEndFormatted,
    usWindowFormatted: `1:00 PM – 2:00 PM ${formatTzShort(openUtc, 'America/New_York')}`,
    worldTimes,
  };
}
