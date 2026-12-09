export type SportId = string;

export type ClassYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | 'Post-4th';

export const CLASS_YEARS: ClassYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Post-4th',
];

export type RosterRole = 'Member' | 'House Leader' | 'House Admin';

export const ROSTER_ROLES: RosterRole[] = [
  'Member',
  'House Leader',
  'House Admin',
];

export interface RosterMember {
  id: string;
  firstName: string;
  lastName: string;
  year: ClassYear;
  role?: RosterRole;
}

export interface LeagueConfig {
  name: string;
  shortName: string;
  season: string;
  schoolDescription: string;
  cupName: string;
  cupDescription: string;
  cupPointsByRank: number[];
  asOfDate: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  abbreviation: string;
  color: string;
  lightBg: string;
  captain: string;
  memberCount: number;
  affiliation: string;
  motto: string;
  roster: RosterMember[];
}

export interface SportStatLabels {
  forLabel: string;
  againstLabel: string;
  diffLabel: string;
  unitName: string;
}

export interface Sport {
  id: SportId;
  name: string;
  shortName: string;
  format: string;
  venue: string;
  scheduleCadence: string;
  allowsTies: boolean;
  pointsForWin: number;
  pointsForTie: number;
  pointsForLoss: number;
  statLabels: SportStatLabels;
  accentColor: string;
  description: string;
  /** Optional per-sport override for Commissioner's Cup points awarded by finish rank (1st, 2nd, ...). */
  cupPointsByRank?: number[];
}

export type GameStatus = 'completed' | 'upcoming';

export interface Game {
  id: string;
  sportId: SportId;
  round: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24-hour local)
  location: string;
  homeTeamId: string;
  awayTeamId: string;
  status: GameStatus;
  homeScore?: number;
  awayScore?: number;
  note?: string;
}

export type GameOutcome = 'W' | 'L' | 'T';

export interface SportTeamStanding {
  teamId: string;
  team: Team;
  sportId: SportId;
  rank: number;
  isTiedRank: boolean;
  gamesPlayed: number;
  wins: number;
  losses: number;
  ties: number;
  winPct: number;
  sportPoints: number;
  scoredFor: number;
  scoredAgainst: number;
  differential: number;
  streak: string;
  recentResults: GameOutcome[];
  cupPoints: number;
}

export interface OverallTeamStanding {
  teamId: string;
  team: Team;
  rank: number;
  isTiedRank: boolean;
  totalCupPoints: number;
  totalGamesPlayed: number;
  totalWins: number;
  totalLosses: number;
  totalTies: number;
  overallWinPct: number;
  sportStandings: Record<SportId, SportTeamStanding>;
  bestSportId: SportId | null;
  recentForm: GameOutcome[];
}

export interface LeagueState {
  config: LeagueConfig;
  teams: Team[];
  sports: Sport[];
  games: Game[];
}
