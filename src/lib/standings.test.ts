import { describe, expect, it } from 'vitest';
import { GAMES, LEAGUE_CONFIG, SPORTS, TEAMS } from '../data/leagueData';
import { CLASS_YEARS } from '../types/league';
import {
  computeAllSportStandings,
  computeOverallStandings,
  computeSportStandings,
} from './standings';

describe('leagueData integrity', () => {
  it('has valid team and sport IDs on every game with no self-matchups', () => {
    const teamIds = new Set(TEAMS.map((t) => t.id));
    const sportIds = new Set(SPORTS.map((s) => s.id));
    const gameIds = new Set<string>();

    for (const game of GAMES) {
      expect(gameIds.has(game.id)).toBe(false);
      gameIds.add(game.id);
      expect(sportIds.has(game.sportId)).toBe(true);
      expect(teamIds.has(game.homeTeamId)).toBe(true);
      expect(teamIds.has(game.awayTeamId)).toBe(true);
      expect(game.homeTeamId).not.toBe(game.awayTeamId);

      if (game.status === 'completed') {
        expect(typeof game.homeScore).toBe('number');
        expect(typeof game.awayScore).toBe('number');
      }
    }
  });

  it('gives every team balanced completed and upcoming games in every sport', () => {
    for (const sport of SPORTS) {
      const sportGames = GAMES.filter((g) => g.sportId === sport.id);
      for (const team of TEAMS) {
        const completed = sportGames.filter(
          (g) =>
            g.status === 'completed' &&
            (g.homeTeamId === team.id || g.awayTeamId === team.id)
        );
        const upcoming = sportGames.filter(
          (g) =>
            g.status === 'upcoming' &&
            (g.homeTeamId === team.id || g.awayTeamId === team.id)
        );
        expect(completed.length, `${sport.id} completed for ${team.id}`).toBe(3);
        expect(upcoming.length, `${sport.id} upcoming for ${team.id}`).toBe(2);
      }
    }
  });

  it('contains the 6 official league sports', () => {
    expect(SPORTS.map((s) => s.id)).toEqual([
      'basketball',
      'badminton',
      'volleyball',
      'futsal',
      'squash',
      'dodgeball',
    ]);
  });

  it('has accurate Red House roster with exact 17 1st Years, valid years, and zero emails', () => {
    const red = TEAMS.find((t) => t.id === 'red')!;
    expect(red.roster).toHaveLength(92);

    const expectedFirstYears = [
      'Sorochi Anyaibe',
      'Khang Bui',
      'Diya Cherian',
      'Rohil Dhaliwal',
      'Harrish Ganesh',
      'Jean-Jacques Hunter',
      'Amanda Kahlenberg',
      'Brooke Keough',
      'Ilyas Kose',
      'Hannah Li',
      'David Mastro',
      'Jessica Plancarte Lopez',
      'Sarah Rojas',
      'Caitlin Schwarz',
      'Julianna Smith',
      'Caitlynn Tran',
      'Anuksha Wickramasinghe',
    ].sort();

    const actualFirstYears = red.roster
      .filter((m) => m.year === '1st Year')
      .map((m) => `${m.firstName} ${m.lastName}`)
      .sort();

    expect(actualFirstYears).toEqual(expectedFirstYears);

    const purple = TEAMS.find((t) => t.id === 'purple')!;
    expect(purple.roster).toHaveLength(93);

    const expectedPurpleFirstYears = [
      'Kiran Abraham-Aggarwal',
      'Priyanka Babu',
      'Eesha Chakraborty',
      'Chin Chin Choi',
      'Wanying Dong',
      'Faris Gomaa',
      'Tara Ivic-Pavlicic',
      'Srijan Kalva',
      'Jessica Kim',
      'Grant Lai',
      'Kai-Lin Liu',
      'Ethan McCarthy',
      'Connor Purcell',
      'Maureen Schwarz',
      'Raveena Vij',
      'Lucy Xu',
    ].sort();

    const actualPurpleFirstYears = purple.roster
      .filter((m) => m.year === '1st Year')
      .map((m) => `${m.firstName} ${m.lastName}`)
      .sort();

    expect(actualPurpleFirstYears).toEqual(expectedPurpleFirstYears);

    for (const team of TEAMS) {
      expect(team.roster.length).toBeGreaterThan(40);
      expect(team.memberCount).toBe(team.roster.length);
      for (const member of team.roster) {
        expect(CLASS_YEARS).toContain(member.year);
        expect(JSON.stringify(member)).not.toContain('@');
      }
    }
  });
});

describe('standings calculations', () => {
  it('conserves total Commissioner Cup points in every sport', () => {
    const expectedSportSum = LEAGUE_CONFIG.cupPointsByRank.reduce((a, b) => a + b, 0);
    const allSportStandings = computeAllSportStandings();

    for (const sport of SPORTS) {
      const rows = allSportStandings[sport.id];
      expect(rows).toHaveLength(TEAMS.length);
      const sum = rows.reduce((acc, r) => acc + r.cupPoints, 0);
      expect(sum).toBeCloseTo(expectedSportSum, 5);
    }
  });

  it('computes overall standings sorted by totalCupPoints descending', () => {
    const overall = computeOverallStandings();
    expect(overall).toHaveLength(TEAMS.length);
    for (let i = 1; i < overall.length; i++) {
      expect(overall[i - 1].totalCupPoints).toBeGreaterThanOrEqual(
        overall[i].totalCupPoints
      );
    }
    for (const row of overall) {
      expect(row.totalGamesPlayed).toBe(18);
      expect(row.totalWins + row.totalLosses + row.totalTies).toBe(18);
    }
  });

  it('splits Cup points evenly when teams are completely tied in a sport', () => {
    const sport = SPORTS[0];
    const mockTeams = TEAMS.slice(0, 2);
    const tiedStandings = computeSportStandings(sport, mockTeams, [], [100, 80]);
    expect(tiedStandings[0].rank).toBe(1);
    expect(tiedStandings[1].rank).toBe(1);
    expect(tiedStandings[0].isTiedRank).toBe(true);
    expect(tiedStandings[0].cupPoints).toBe(90);
    expect(tiedStandings[1].cupPoints).toBe(90);
  });

  it('respects per-sport custom Cup point overrides when computing sport and overall standings', () => {
    const customSports = SPORTS.map((s) =>
      s.id === 'basketball'
        ? { ...s, cupPointsByRank: [150, 120, 95, 70, 45, 20] }
        : s
    );
    const bbStandings = computeSportStandings(customSports[0], TEAMS, GAMES);
    expect(bbStandings[0].cupPoints).toBe(150);
    expect(bbStandings[1].cupPoints).toBe(120);

    const overallDefault = computeOverallStandings(TEAMS, SPORTS, GAMES);
    const overallCustom = computeOverallStandings(TEAMS, customSports, GAMES);

    const bbWinnerId = bbStandings[0].teamId;
    const defaultRow = overallDefault.find((r) => r.teamId === bbWinnerId)!;
    const customRow = overallCustom.find((r) => r.teamId === bbWinnerId)!;
    expect(customRow.totalCupPoints - defaultRow.totalCupPoints).toBe(50);
  });
});
