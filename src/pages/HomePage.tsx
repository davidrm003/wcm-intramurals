import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  ChevronRight,
  Info,
  Trophy,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FormPills } from '../components/FormPills';
import { GameCard } from '../components/GameCard';
import { RankBadge } from '../components/RankBadge';
import { SportIcon } from '../components/SportIcon';
import { TeamBadge } from '../components/TeamBadge';
import { useLeague } from '../context/LeagueContext';
import {
  formatCupPoints,
  formatOrdinal,
  formatRecord,
  formatWinPct,
} from '../lib/format';
import {
  computeAllSportStandings,
  computeOverallStandings,
  getEffectiveCupPoints,
  getUpcomingGames,
} from '../lib/standings';
import type { SportId } from '../types/league';

type SortKey = 'cup' | 'winPct' | SportId;

export function HomePage() {
  const { config, teams, sports, games } = useLeague();
  const [sortBy, setSortBy] = useState<SortKey>('cup');
  const [showScoringInfo, setShowScoringInfo] = useState(false);

  const overallStandings = useMemo(
    () => computeOverallStandings(teams, sports, games, config.cupPointsByRank),
    [teams, sports, games, config.cupPointsByRank]
  );
  const allSportStandings = useMemo(
    () => computeAllSportStandings(sports, teams, games, config.cupPointsByRank),
    [sports, teams, games, config.cupPointsByRank]
  );
  const upcomingGames = useMemo(() => getUpcomingGames(games, 6), [games]);

  const totalAthletes = useMemo(
    () => teams.reduce((sum, t) => sum + t.memberCount, 0),
    [teams]
  );
  const completedCount = useMemo(
    () => games.filter((g) => g.status === 'completed').length,
    [games]
  );
  const upcomingCount = games.length - completedCount;

  const leader = overallStandings[0];
  const maxCupPts = leader?.totalCupPoints || 1;
  const customWeightedSports = useMemo(
    () => sports.filter((s) => s.cupPointsByRank && s.cupPointsByRank.length > 0),
    [sports]
  );

  const sortedRows = useMemo(() => {
    const copy = [...overallStandings];
    if (sortBy === 'cup') {
      return copy;
    }
    if (sortBy === 'winPct') {
      return copy.sort(
        (a, b) =>
          b.overallWinPct - a.overallWinPct ||
          b.totalCupPoints - a.totalCupPoints
      );
    }
    return copy.sort((a, b) => {
      const sa = a.sportStandings[sortBy];
      const sb = b.sportStandings[sortBy];
      if (!sa || !sb) return b.totalCupPoints - a.totalCupPoints;
      return (
        sa.rank - sb.rank ||
        sb.cupPoints - sa.cupPoints ||
        b.totalCupPoints - a.totalCupPoints
      );
    });
  }, [overallStandings, sortBy]);

  return (
    <div>
      {/* Athletic Hero Banner */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="athletic-grid absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#C81E32]/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-rose-200 uppercase backdrop-blur-xs">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                <span>
                  {config.season} · {config.cupName}
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl">
                {config.name}{' '}
                <span className="text-rose-400">Overall Standings</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Track every team in the race for the {config.cupName} across{' '}
                {sports.length} intramural sports. Click any team for their full
                multi-sport schedule or dive into individual sport standings.
              </p>

              {/* Quick League KPIs */}
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2">
                  <div className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                    Teams & Athletes
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-display text-xl font-bold tabular-nums">
                    <Users className="h-4 w-4 text-rose-400" />
                    {teams.length} Teams · ~{totalAthletes}
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2">
                  <div className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                    Season Progress
                  </div>
                  <div className="mt-0.5 font-display text-xl font-bold tabular-nums">
                    {completedCount} Played · {upcomingCount} Left
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2">
                  <div className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                    Active Sports
                  </div>
                  <div className="mt-0.5 font-display text-xl font-bold tabular-nums">
                    {sports.length} Leagues
                  </div>
                </div>
              </div>
            </div>

            {/* Cup Leader Spotlight Card */}
            {leader && (
              <Link
                to={`/teams/${leader.team.id}`}
                className="group block rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm transition-all hover:border-amber-400/50 hover:bg-white/[0.09]"
              >
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5" />
                    Current Cup Leader
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-slate-300 transition-transform group-hover:translate-x-0.5">
                    Team View <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  <TeamBadge team={leader.team} size="lg" />
                  <div className="min-w-0">
                    <div className="truncate font-display text-2xl font-extrabold tracking-tight text-white uppercase">
                      {leader.team.name}
                    </div>
                    <div className="text-xs text-slate-300">
                      {leader.team.affiliation}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5">
                  <div>
                    <div className="text-[11px] text-slate-400 uppercase">Cup Pts</div>
                    <div className="font-display text-2xl font-extrabold text-amber-300 tabular-nums">
                      {formatCupPoints(leader.totalCupPoints)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 uppercase">Record</div>
                    <div className="font-display text-2xl font-bold text-white tabular-nums">
                      {formatRecord(
                        leader.totalWins,
                        leader.totalLosses,
                        leader.totalTies
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 uppercase">Win %</div>
                    <div className="font-display text-2xl font-bold text-emerald-300 tabular-nums">
                      {formatWinPct(leader.overallWinPct)}
                    </div>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Overall Commissioner's Cup Leaderboard */}
        <section aria-labelledby="overall-standings-heading">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2
                id="overall-standings-heading"
                className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-3xl"
              >
                {config.cupName} Leaderboard
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Combined rankings across all {sports.length} sports · Click a sport column to sort or inspect
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {sortBy !== 'cup' && (
                <button
                  type="button"
                  onClick={() => setSortBy('cup')}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Reset to Overall Rank
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowScoringInfo((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Info className="h-3.5 w-3.5 text-slate-400" />
                <span>How Cup Points Work</span>
              </button>
            </div>
          </div>

          {showScoringInfo && (
            <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-sm text-slate-600">{config.cupDescription}</p>
              <div className="mt-3">
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  League Default Points by Rank
                </div>
                <div className="flex flex-wrap gap-2">
                  {config.cupPointsByRank.slice(0, teams.length).map((pts, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-md bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 tabular-nums"
                    >
                      <span className="text-slate-400">{formatOrdinal(i + 1)}</span>
                      <span className="text-slate-950">{pts} pts</span>
                    </span>
                  ))}
                </div>
              </div>

              {customWeightedSports.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-2 text-[11px] font-bold tracking-wider text-[#C81E32] uppercase">
                    Custom Per-Sport Point Overrides
                  </div>
                  <div className="space-y-2">
                    {customWeightedSports.map((sport) => {
                      const tiers = getEffectiveCupPoints(sport, config.cupPointsByRank);
                      return (
                        <div key={sport.id} className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex min-w-28 items-center gap-1.5 font-bold text-slate-800">
                            <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
                            {sport.name}:
                          </span>
                          {tiers.slice(0, teams.length).map((pts, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-rose-50 px-2 py-0.5 font-semibold text-rose-900 tabular-nums"
                            >
                              {formatOrdinal(idx + 1)}: {pts}
                            </span>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Desktop Full Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <th className="w-14 py-3.5 pl-5 pr-2">Rank</th>
                    <th className="min-w-[210px] py-3.5 px-3">Team</th>
                    <th className="py-3.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSortBy('cup')}
                        className={`inline-flex items-center gap-1 uppercase transition-colors hover:text-slate-950 ${
                          sortBy === 'cup' ? 'text-[#C81E32]' : ''
                        }`}
                      >
                        Cup Pts
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSortBy('winPct')}
                        className={`inline-flex items-center gap-1 uppercase transition-colors hover:text-slate-950 ${
                          sortBy === 'winPct' ? 'text-[#C81E32]' : ''
                        }`}
                      >
                        Overall
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    {sports.map((sport) => (
                      <th key={sport.id} className="py-3.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => setSortBy(sport.id)}
                          title={`Sort by ${sport.name} rank`}
                          className={`inline-flex flex-col items-center gap-0.5 uppercase transition-colors hover:text-slate-950 ${
                            sortBy === sport.id ? 'text-[#C81E32]' : ''
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
                            <span>{sport.shortName}</span>
                          </span>
                        </button>
                      </th>
                    ))}
                    <th className="py-3.5 pl-2 pr-5 text-right">Last 5</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {sortedRows.map((row) => {
                    const barPct = Math.round((row.totalCupPoints / maxCupPts) * 100);
                    return (
                      <tr
                        key={row.teamId}
                        className="group transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pl-5 pr-2">
                          <RankBadge rank={row.rank} isTied={row.isTiedRank} />
                        </td>

                        <td className="py-3.5 px-3">
                          <Link
                            to={`/teams/${row.teamId}`}
                            className="flex items-center gap-3"
                          >
                            <TeamBadge team={row.team} size="md" />
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-slate-900 transition-colors group-hover:text-[#C81E32]">
                                {row.team.name}
                              </div>
                              <div className="truncate text-xs text-slate-400">
                                {row.team.affiliation}
                              </div>
                            </div>
                          </Link>
                        </td>

                        <td className="py-3.5 px-3 text-right">
                          <div className="flex flex-col items-end">
                            <span className="font-display text-2xl leading-none font-extrabold text-slate-950 tabular-nums">
                              {formatCupPoints(row.totalCupPoints)}
                            </span>
                            <div className="mt-1.5 h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${barPct}%`,
                                  backgroundColor: row.team.color,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center tabular-nums">
                          <div className="font-semibold text-slate-900">
                            {formatRecord(
                              row.totalWins,
                              row.totalLosses,
                              row.totalTies
                            )}
                          </div>
                          <div className="text-[11px] font-medium text-slate-400">
                            {formatWinPct(row.overallWinPct)}
                          </div>
                        </td>

                        {sports.map((sport) => {
                          const s = row.sportStandings[sport.id];
                          if (!s) return <td key={sport.id} className="py-3.5 px-2 text-center">—</td>;
                          const isTop = s.rank === 1;
                          const isPodium = s.rank <= 3;
                          return (
                            <td key={sport.id} className="py-3.5 px-2 text-center">
                              <Link
                                to={`/sports/${sport.id}`}
                                className={`inline-flex flex-col items-center rounded-lg px-2 py-1 transition-colors hover:bg-slate-100 ${
                                  sortBy === sport.id ? 'bg-rose-50/70' : ''
                                }`}
                                title={`${row.team.name} in ${sport.name}: ${formatOrdinal(s.rank, s.isTiedRank)} (${formatRecord(s.wins, s.losses, s.ties, sport.allowsTies)}) · ${formatCupPoints(s.cupPoints)} Cup pts`}
                              >
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                                    isTop
                                      ? 'bg-amber-100 text-amber-900'
                                      : isPodium
                                        ? 'bg-emerald-50 text-emerald-800'
                                        : 'text-slate-600'
                                  }`}
                                >
                                  #{s.rank}
                                </span>
                                <span className="mt-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
                                  {formatCupPoints(s.cupPoints)}p
                                </span>
                              </Link>
                            </td>
                          );
                        })}

                        <td className="py-3.5 pl-2 pr-5 text-right">
                          <FormPills results={row.recentForm} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Responsive Cards */}
          <div className="space-y-3 lg:hidden">
            {sortedRows.map((row) => (
              <div
                key={row.teamId}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={`/teams/${row.teamId}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <RankBadge rank={row.rank} isTied={row.isTiedRank} />
                    <TeamBadge team={row.team} size="md" />
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-900">
                        {row.team.name}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {formatRecord(
                          row.totalWins,
                          row.totalLosses,
                          row.totalTies
                        )}{' '}
                        ({formatWinPct(row.overallWinPct)})
                      </div>
                    </div>
                  </Link>
                  <div className="text-right">
                    <div className="font-display text-2xl leading-none font-extrabold text-slate-950 tabular-nums">
                      {formatCupPoints(row.totalCupPoints)}
                    </div>
                    <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Cup Pts
                    </div>
                  </div>
                </div>

                {/* Per-Sport Grid */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-3">
                  {sports.map((sport) => {
                    const s = row.sportStandings[sport.id];
                    if (!s) return null;
                    return (
                      <Link
                        key={sport.id}
                        to={`/sports/${sport.id}`}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5 text-xs hover:bg-slate-100"
                      >
                        <span className="truncate font-medium text-slate-600">
                          {sport.shortName}
                        </span>
                        <span
                          className={`ml-1 font-bold tabular-nums ${
                            s.rank === 1
                              ? 'text-amber-700'
                              : s.rank <= 3
                                ? 'text-emerald-700'
                                : 'text-slate-700'
                          }`}
                        >
                          #{s.rank}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Two-Column Quick Navigation: Sports Directory + Upcoming Games */}
        <section className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          {/* Sports Quick Nav */}
          <div>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
                  Browse by Sport
                </h2>
                <p className="text-sm text-slate-500">
                  Individual standings, differentials, and schedules
                </p>
              </div>
              <Link
                to="/sports"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#C81E32] hover:text-rose-800"
              >
                All Sports <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {sports.map((sport) => {
                const standings = allSportStandings[sport.id] ?? [];
                const topTeam = standings[0];
                const sportGames = games.filter((g) => g.sportId === sport.id);
                const done = sportGames.filter((g) => g.status === 'completed').length;

                return (
                  <Link
                    key={sport.id}
                    to={`/sports/${sport.id}`}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-1"
                      style={{ backgroundColor: sport.accentColor }}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${sport.accentColor}15`,
                            color: sport.accentColor,
                          }}
                        >
                          <SportIcon sportId={sport.id} className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="font-display text-xl leading-tight font-extrabold text-slate-950 uppercase group-hover:text-[#C81E32]">
                            {sport.name}
                          </div>
                          <div className="text-xs font-medium text-slate-500">
                            {sport.format}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
                    </div>

                    {topTeam && (
                      <div className="mt-3.5 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                            #1
                          </span>
                          <span className="truncate font-semibold text-slate-800">
                            {topTeam.team.name}
                          </span>
                        </div>
                        <span className="ml-2 shrink-0 font-bold text-slate-600 tabular-nums">
                          {formatRecord(
                            topTeam.wins,
                            topTeam.losses,
                            topTeam.ties,
                            sport.allowsTies
                          )}
                        </span>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-slate-400">
                      <span className="truncate">{sport.venue}</span>
                      <span className="ml-2 shrink-0 tabular-nums">
                        {done}/{sportGames.length} games
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Upcoming Games Feed */}
          <div>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
                  Upcoming Games
                </h2>
                <p className="text-sm text-slate-500">Next matchups on campus</p>
              </div>
              <Link
                to="/schedule"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#C81E32] hover:text-rose-800"
              >
                Full Schedule <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingGames.map((game) => (
                <GameCard key={game.id} game={game} compact />
              ))}
            </div>

            <Link
              to="/schedule"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
            >
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Explore All {upcomingCount} Upcoming Matchups</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
