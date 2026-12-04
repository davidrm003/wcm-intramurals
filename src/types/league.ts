export type SportId =
  | 'basketball'
  | 'soccer'
  | 'volleyball'
  | 'flag-football'
  | 'pickleball'
  | 'dodgeball';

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
  bestSportId: SportId;
  recentForm: GameOutcome[];
}
