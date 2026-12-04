import { GAMES, LEAGUE_CONFIG, SPORTS, TEAMS } from '../data/leagueData';
import type {
  Game,
  GameOutcome,
  OverallTeamStanding,
  Sport,
  SportId,
  SportTeamStanding,
  Team,
} from '../types/league';

export function compareGamesChronological(a: Game, b: Game): number {
  const dateCompare = a.date.localeCompare(b.date);
  if (dateCompare !== 0) return dateCompare;
  const timeCompare = a.time.localeCompare(b.time);
  if (timeCompare !== 0) return timeCompare;
  return a.id.localeCompare(b.id);
}

export function compareGamesReverseChronological(a: Game, b: Game): number {
  return -compareGamesChronological(a, b);
}

export function getTeamById(teamId: string, teams: Team[] = TEAMS): Team | undefined {
  return teams.find((t) => t.id === teamId);
}

export function getSportById(sportId: string, sports: Sport[] = SPORTS): Sport | undefined {
  return sports.find((s) => s.id === sportId);
}

export function getEffectiveCupPoints(
  sport: Sport,
  defaultCupPointsByRank: number[] = LEAGUE_CONFIG.cupPointsByRank
): number[] {
  return sport.cupPointsByRank && sport.cupPointsByRank.length > 0
    ? sport.cupPointsByRank
    : defaultCupPointsByRank;
}

function computeStreak(results: GameOutcome[]): string {
  if (results.length === 0) return '—';
  const latest = results[results.length - 1];
  let count = 1;
  for (let i = results.length - 2; i >= 0; i--) {
    if (results[i] === latest) {
      count += 1;
    } else {
      break;
    }
  }
  return `${latest}${count}`;
}

export function getGameOutcomeForTeam(game: Game, teamId: string): GameOutcome | null {
  if (game.status !== 'completed' || game.homeScore === undefined || game.awayScore === undefined) {
    return null;
  }
  const isHome = game.homeTeamId === teamId;
  const isAway = game.awayTeamId === teamId;
  if (!isHome && !isAway) return null;

  const myScore = isHome ? game.homeScore : game.awayScore;
  const oppScore = isHome ? game.awayScore : game.homeScore;
  if (myScore > oppScore) return 'W';
  if (myScore < oppScore) return 'L';
  return 'T';
}

function areSportRowsTied(a: SportTeamStanding, b: SportTeamStanding): boolean {
  return (
    a.sportPoints === b.sportPoints &&
    Math.abs(a.winPct - b.winPct) < 1e-9 &&
    a.differential === b.differential &&
    a.scoredFor === b.scoredFor
  );
}

export function computeSportStandings(
  sport: Sport,
  teams: Team[] = TEAMS,
  games: Game[] = GAMES,
  defaultCupPointsByRank: number[] = LEAGUE_CONFIG.cupPointsByRank
): SportTeamStanding[] {
  const cupPointsTable = getEffectiveCupPoints(sport, defaultCupPointsByRank);
  const sportGames = games
    .filter((g) => g.sportId === sport.id && g.status === 'completed')
    .sort(compareGamesChronological);

  const statsMap = new Map<
    string,
    {
      wins: number;
      losses: number;
      ties: number;
      scoredFor: number;
      scoredAgainst: number;
      results: GameOutcome[];
    }
  >();

  for (const team of teams) {
    statsMap.set(team.id, {
      wins: 0,
      losses: 0,
      ties: 0,
      scoredFor: 0,
      scoredAgainst: 0,
      results: [],
    });
  }

  for (const game of sportGames) {
    if (game.homeScore === undefined || game.awayScore === undefined) continue;
    const home = statsMap.get(game.homeTeamId);
    const away = statsMap.get(game.awayTeamId);
    if (!home || !away) continue;

    home.scoredFor += game.homeScore;
    home.scoredAgainst += game.awayScore;
    away.scoredFor += game.awayScore;
    away.scoredAgainst += game.homeScore;

    if (game.homeScore > game.awayScore) {
      home.wins += 1;
      home.results.push('W');
      away.losses += 1;
      away.results.push('L');
    } else if (game.homeScore < game.awayScore) {
      away.wins += 1;
      away.results.push('W');
      home.losses += 1;
      home.results.push('L');
    } else {
      home.ties += 1;
      home.results.push('T');
      away.ties += 1;
      away.results.push('T');
    }
  }

  const rows: SportTeamStanding[] = teams.map((team) => {
    const s = statsMap.get(team.id)!;
    const gamesPlayed = s.wins + s.losses + s.ties;
    const winPct = gamesPlayed > 0 ? (s.wins + s.ties * 0.5) / gamesPlayed : 0;
    const sportPoints =
      s.wins * sport.pointsForWin + s.ties * sport.pointsForTie + s.losses * sport.pointsForLoss;
    const differential = s.scoredFor - s.scoredAgainst;

    return {
      teamId: team.id,
      team,
      sportId: sport.id,
      rank: 1,
      isTiedRank: false,
      gamesPlayed,
      wins: s.wins,
      losses: s.losses,
      ties: s.ties,
      winPct,
      sportPoints,
      scoredFor: s.scoredFor,
      scoredAgainst: s.scoredAgainst,
      differential,
      streak: computeStreak(s.results),
      recentResults: s.results.slice(-5),
      cupPoints: 0,
    };
  });

  rows.sort((a, b) => {
    if (b.sportPoints !== a.sportPoints) return b.sportPoints - a.sportPoints;
    if (Math.abs(b.winPct - a.winPct) > 1e-9) return b.winPct - a.winPct;
    if (b.differential !== a.differential) return b.differential - a.differential;
    if (b.scoredFor !== a.scoredFor) return b.scoredFor - a.scoredFor;
    return a.team.name.localeCompare(b.team.name);
  });

  // Assign ranks and split Cup points across exact ties
  let idx = 0;
  while (idx < rows.length) {
    let end = idx + 1;
    while (end < rows.length && areSportRowsTied(rows[idx], rows[end])) {
      end += 1;
    }

    const groupSize = end - idx;
    let totalGroupCupPts = 0;
    for (let pos = idx; pos < end; pos++) {
      totalGroupCupPts += cupPointsTable[pos] ?? 0;
    }
    const splitCupPts = Math.round((totalGroupCupPts / groupSize) * 10) / 10;

    for (let pos = idx; pos < end; pos++) {
      rows[pos].rank = idx + 1;
      rows[pos].isTiedRank = groupSize > 1;
      rows[pos].cupPoints = splitCupPts;
    }

    idx = end;
  }

  return rows;
}

export function computeAllSportStandings(
  sports: Sport[] = SPORTS,
  teams: Team[] = TEAMS,
  games: Game[] = GAMES,
  defaultCupPointsByRank: number[] = LEAGUE_CONFIG.cupPointsByRank
): Record<SportId, SportTeamStanding[]> {
  const result: Record<SportId, SportTeamStanding[]> = {};
  for (const sport of sports) {
    result[sport.id] = computeSportStandings(sport, teams, games, defaultCupPointsByRank);
  }
  return result;
}

export function computeOverallStandings(
  teams: Team[] = TEAMS,
  sports: Sport[] = SPORTS,
  games: Game[] = GAMES,
  defaultCupPointsByRank: number[] = LEAGUE_CONFIG.cupPointsByRank
): OverallTeamStanding[] {
  const bySport = computeAllSportStandings(sports, teams, games, defaultCupPointsByRank);
  const completedChronological = games
    .filter((g) => g.status === 'completed')
    .sort(compareGamesChronological);

  const rows: OverallTeamStanding[] = teams.map((team) => {
    const sportStandings: Record<SportId, SportTeamStanding> = {};
    let totalCupPoints = 0;
    let totalGamesPlayed = 0;
    let totalWins = 0;
    let totalLosses = 0;
    let totalTies = 0;
    let bestSportId: SportId | null = sports[0]?.id ?? null;
    let bestSportRank = Number.POSITIVE_INFINITY;
    let bestSportCupPts = -1;

    for (const sport of sports) {
      const standing = bySport[sport.id]?.find((r) => r.teamId === team.id);
      if (!standing) continue;
      sportStandings[sport.id] = standing;
      totalCupPoints += standing.cupPoints;
      totalGamesPlayed += standing.gamesPlayed;
      totalWins += standing.wins;
      totalLosses += standing.losses;
      totalTies += standing.ties;

      if (
        standing.rank < bestSportRank ||
        (standing.rank === bestSportRank && standing.cupPoints > bestSportCupPts)
      ) {
        bestSportRank = standing.rank;
        bestSportCupPts = standing.cupPoints;
        bestSportId = sport.id;
      }
    }

    const overallWinPct =
      totalGamesPlayed > 0 ? (totalWins + totalTies * 0.5) / totalGamesPlayed : 0;

    const recentForm: GameOutcome[] = [];
    for (const game of completedChronological) {
      const outcome = getGameOutcomeForTeam(game, team.id);
      if (outcome) recentForm.push(outcome);
    }

    return {
      teamId: team.id,
      team,
      rank: 1,
      isTiedRank: false,
      totalCupPoints: Math.round(totalCupPoints * 10) / 10,
      totalGamesPlayed,
      totalWins,
      totalLosses,
      totalTies,
      overallWinPct,
      sportStandings,
      bestSportId,
      recentForm: recentForm.slice(-5),
    };
  });

  rows.sort((a, b) => {
    if (b.totalCupPoints !== a.totalCupPoints) return b.totalCupPoints - a.totalCupPoints;
    if (Math.abs(b.overallWinPct - a.overallWinPct) > 1e-9) return b.overallWinPct - a.overallWinPct;
    if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
    return a.team.name.localeCompare(b.team.name);
  });

  let idx = 0;
  while (idx < rows.length) {
    let end = idx + 1;
    while (
      end < rows.length &&
      rows[idx].totalCupPoints === rows[end].totalCupPoints &&
      Math.abs(rows[idx].overallWinPct - rows[end].overallWinPct) < 1e-9
    ) {
      end += 1;
    }
    const isTied = end - idx > 1;
    for (let pos = idx; pos < end; pos++) {
      rows[pos].rank = idx + 1;
      rows[pos].isTiedRank = isTied;
    }
    idx = end;
  }

  return rows;
}

export function getUpcomingGames(games: Game[] = GAMES, limit?: number): Game[] {
  const upcoming = games
    .filter((g) => g.status === 'upcoming')
    .sort(compareGamesChronological);
  return limit !== undefined ? upcoming.slice(0, limit) : upcoming;
}

export function getRecentCompletedGames(games: Game[] = GAMES, limit?: number): Game[] {
  const completed = games
    .filter((g) => g.status === 'completed')
    .sort(compareGamesReverseChronological);
  return limit !== undefined ? completed.slice(0, limit) : completed;
}

export function getTeamGames(teamId: string, games: Game[] = GAMES): Game[] {
  return games.filter((g) => g.homeTeamId === teamId || g.awayTeamId === teamId);
}
