import { LEAGUE_CONFIG } from '../data/leagueData';
import type { Team } from '../types/league';

const SHORT_DATE_FMT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const MONTH_DAY_FMT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatGameDate(isoDate: string, asOfDate = LEAGUE_CONFIG.asOfDate): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (isoDate === asOfDate) {
    return `Today · ${MONTH_DAY_FMT.format(dt)}`;
  }
  return SHORT_DATE_FMT.format(dt);
}

export function formatCompactDate(isoDate: string, asOfDate = LEAGUE_CONFIG.asOfDate): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (isoDate === asOfDate) {
    return 'Today';
  }
  return MONTH_DAY_FMT.format(dt);
}

export function formatGameTime(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const hour = Number(hStr);
  if (Number.isNaN(hour)) return time24;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${mStr ?? '00'} ${suffix}`;
}

export function formatRecord(wins: number, losses: number, ties: number, showTies = true): string {
  if (!showTies && ties === 0) {
    return `${wins}–${losses}`;
  }
  return `${wins}–${losses}–${ties}`;
}

export function formatWinPct(winPct: number): string {
  return `.${Math.round(winPct * 1000)
    .toString()
    .padStart(3, '0')}`.replace(/^\.1000$/, '1.000');
}

export function formatSignedNumber(n: number): string {
  if (n > 0) return `+${n}`;
  return `${n}`;
}

export function formatOrdinal(rank: number, isTied = false): string {
  const prefix = isTied ? 'T-' : '';
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${prefix}${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${prefix}${rank}st`;
    case 2:
      return `${prefix}${rank}nd`;
    case 3:
      return `${prefix}${rank}rd`;
    default:
      return `${prefix}${rank}th`;
  }
}

export function formatCupPoints(pts: number): string {
  return Number.isInteger(pts) ? `${pts}` : pts.toFixed(1);
}

export function getTeamLeadersLabel(team: Team): string {
  const leaders = team.roster.filter((m) => m.role === 'House Leader');
  if (leaders.length > 0) {
    return leaders.map((l) => `${l.firstName} ${l.lastName}`).join(', ');
  }
  return team.captain;
}
