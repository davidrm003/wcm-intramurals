import { Calendar, Clock, Filter, MapPin, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FormPills } from '../components/FormPills';
import { GameCard } from '../components/GameCard';
import { RankBadge } from '../components/RankBadge';
import { SportIcon } from '../components/SportIcon';
import { TeamBadge } from '../components/TeamBadge';
import { useLeague } from '../context/LeagueContext';
import {
  formatCupPoints,
  formatOrdinal,
  formatSignedNumber,
  formatWinPct,
} from '../lib/format';
import {
  compareGamesChronological,
  compareGamesReverseChronological,
  computeSportStandings,
  getEffectiveCupPoints,
  getSportById,
} from '../lib/standings';

type ScheduleFilter = 'all' | 'upcoming' | 'completed';

export function SportDetailPage() {
  const { sportId } = useParams<{ sportId: string }>();
  const { config, teams, sports, games } = useLeague();
  const sport = getSportById(sportId ?? '', sports);

  const [scheduleFilter, setScheduleFilter] = useState<ScheduleFilter>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');

  const standings = useMemo(
    () =>
      sport
        ? computeSportStandings(sport, teams, games, config.cupPointsByRank)
        : [],
    [sport, teams, games, config.cupPointsByRank]
  );

  const sportGames = useMemo(
    () => (sport ? games.filter((g) => g.sportId === sport.id) : []),
    [sport, games]
  );

  const upcomingGames = useMemo(
    () =>
      sportGames
        .filter(
          (g) =>
            g.status === 'upcoming' &&
            (teamFilter === 'all' ||
              g.homeTeamId === teamFilter ||
              g.awayTeamId === teamFilter)
        )
        .sort(compareGamesChronological),
    [sportGames, teamFilter]
  );

  const completedGames = useMemo(
    () =>
      sportGames
        .filter(
          (g) =>
            g.status === 'completed' &&
            (teamFilter === 'all' ||
              g.homeTeamId === teamFilter ||
              g.awayTeamId === teamFilter)
        )
        .sort(compareGamesReverseChronological),
    [sportGames, teamFilter]
  );

  if (!sport) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 uppercase">
          Sport Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          We couldn&apos;t find that intramural sport.
        </p>
        <Link
          to="/sports"
          className="mt-6 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81E32]"
        >
          Browse All Sports
        </Link>
      </div>
    );
  }

  const totalCompleted = sportGames.filter((g) => g.status === 'completed').length;
  const totalUpcoming = sportGames.length - totalCompleted;
  const effectiveCupTiers = getEffectiveCupPoints(sport, config.cupPointsByRank);
  const hasCustomTiers = Boolean(
    sport.cupPointsByRank && sport.cupPointsByRank.length > 0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Sport Switcher Pill Bar */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        {sports.map((s) => {
          const active = s.id === sport.id;
          return (
            <Link
              key={s.id}
              to={`/sports/${s.id}`}
              onClick={() => {
                setTeamFilter('all');
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950'
              }`}
            >
              <SportIcon sportId={s.id} className="h-3.5 w-3.5" />
              <span>{s.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Sport Hero Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: sport.accentColor }}
        />
        <div className="p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: `${sport.accentColor}15`,
                  color: sport.accentColor,
                }}
              >
                <SportIcon sportId={sport.id} className="h-7 w-7" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl leading-none font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
                    {sport.name}
                  </h1>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {sport.format}
                  </span>
                  {hasCustomTiers && (
                    <span className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200/70">
                      Custom Cup Points
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  {sport.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {sport.venue}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {sport.scheduleCadence}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-slate-400" />
                    Scoring: Win {sport.pointsForWin} pts
                    {sport.allowsTies ? ` · Tie ${sport.pointsForTie} pt` : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 gap-3">
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-200/80">
                <div className="font-display text-2xl leading-none font-extrabold text-slate-950 tabular-nums">
                  {totalCompleted}
                </div>
                <div className="mt-1 text-[11px] font-semibold text-slate-500 uppercase">
                  Completed
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-200/80">
                <div className="font-display text-2xl leading-none font-extrabold text-[#C81E32] tabular-nums">
                  {totalUpcoming}
                </div>
                <div className="mt-1 text-[11px] font-semibold text-slate-500 uppercase">
                  Upcoming
                </div>
              </div>
            </div>
          </div>

          {/* Cup Point Tiers Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {config.cupName} Value:
            </span>
            {effectiveCupTiers.slice(0, teams.length).map((pts, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200/70 tabular-nums"
              >
                <span className="text-slate-400">{formatOrdinal(i + 1)}</span>
                <span>{pts}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Standings Table */}
      <section className="mt-8" aria-labelledby="sport-standings-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="sport-standings-heading"
              className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase"
            >
              {sport.name} Standings
            </h2>
            <p className="text-xs text-slate-500">
              Top 4 teams qualify for division playoffs · Ranked by sport points, win %, and{' '}
              {sport.statLabels.unitName} differential
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Playoff Position (Top 4)
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <th className="w-14 py-3.5 pl-5 pr-2">Rank</th>
                  <th className="min-w-[190px] py-3.5 px-3">Team</th>
                  <th className="py-3.5 px-2.5 text-center">GP</th>
                  <th className="py-3.5 px-2.5 text-center">W</th>
                  <th className="py-3.5 px-2.5 text-center">L</th>
                  {sport.allowsTies && (
                    <th className="py-3.5 px-2.5 text-center">T</th>
                  )}
                  <th className="py-3.5 px-2.5 text-center">Win %</th>
                  <th className="py-3.5 px-2.5 text-center text-slate-900">Pts</th>
                  <th className="py-3.5 px-2.5 text-center">
                    {sport.statLabels.forLabel}
                  </th>
                  <th className="py-3.5 px-2.5 text-center">
                    {sport.statLabels.againstLabel}
                  </th>
                  <th className="py-3.5 px-2.5 text-center">
                    {sport.statLabels.diffLabel}
                  </th>
                  <th className="py-3.5 px-2.5 text-center">Streak</th>
                  <th className="hidden py-3.5 px-2.5 text-center md:table-cell">Form</th>
                  <th className="py-3.5 pl-2.5 pr-5 text-right">Cup Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
                {standings.map((row, index) => {
                  const isPlayoffCutoff = index === 3;
                  const streakPositive = row.streak.startsWith('W');
                  const streakNegative = row.streak.startsWith('L');
                  return (
                    <tr
                      key={row.teamId}
                      className={`group transition-colors hover:bg-slate-50/80 ${
                        isPlayoffCutoff ? 'border-b-2 border-b-emerald-500/40' : ''
                      }`}
                    >
                      <td className="relative py-3.5 pl-5 pr-2">
                        {index < 4 && (
                          <span
                            className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-emerald-500"
                            aria-hidden="true"
                          />
                        )}
                        <RankBadge rank={row.rank} isTied={row.isTiedRank} />
                      </td>

                      <td className="py-3.5 px-3">
                        <Link
                          to={`/teams/${row.teamId}`}
                          className="flex items-center gap-2.5"
                        >
                          <TeamBadge team={row.team} size="sm" />
                          <span className="font-semibold text-slate-900 transition-colors group-hover:text-[#C81E32]">
                            {row.team.name}
                          </span>
                        </Link>
                      </td>

                      <td className="py-3.5 px-2.5 text-center text-slate-600">
                        {row.gamesPlayed}
                      </td>
                      <td className="py-3.5 px-2.5 text-center font-semibold text-slate-900">
                        {row.wins}
                      </td>
                      <td className="py-3.5 px-2.5 text-center text-slate-600">
                        {row.losses}
                      </td>
                      {sport.allowsTies && (
                        <td className="py-3.5 px-2.5 text-center text-slate-600">
                          {row.ties}
                        </td>
                      )}
                      <td className="py-3.5 px-2.5 text-center text-slate-600">
                        {formatWinPct(row.winPct)}
                      </td>
                      <td className="py-3.5 px-2.5 text-center">
                        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 font-display text-base font-extrabold text-slate-950">
                          {row.sportPoints}
                        </span>
                      </td>
                      <td className="py-3.5 px-2.5 text-center text-slate-600">
                        {row.scoredFor}
                      </td>
                      <td className="py-3.5 px-2.5 text-center text-slate-600">
                        {row.scoredAgainst}
                      </td>
                      <td
                        className={`py-3.5 px-2.5 text-center font-semibold ${
                          row.differential > 0
                            ? 'text-emerald-700'
                            : row.differential < 0
                              ? 'text-rose-600'
                              : 'text-slate-500'
                        }`}
                      >
                        {formatSignedNumber(row.differential)}
                      </td>
                      <td className="py-3.5 px-2.5 text-center">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-xs font-bold ${
                            streakPositive
                              ? 'bg-emerald-50 text-emerald-700'
                              : streakNegative
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {row.streak}
                        </span>
                      </td>
                      <td className="hidden py-3.5 px-2.5 text-center md:table-cell">
                        <FormPills results={row.recentResults} />
                      </td>
                      <td className="py-3.5 pl-2.5 pr-5 text-right">
                        <span className="font-display text-lg font-extrabold text-slate-900">
                          +{formatCupPoints(row.cupPoints)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Sport Schedule & Results */}
      <section className="mt-10" aria-labelledby="sport-schedule-heading">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="sport-schedule-heading"
              className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase"
            >
              {sport.name} Schedule & Results
            </h2>
            <p className="text-sm text-slate-500">
              Upcoming matchups and official final scores
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter Pills */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              {(
                [
                  { id: 'all', label: `All (${upcomingGames.length + completedGames.length})` },
                  { id: 'upcoming', label: `Upcoming (${upcomingGames.length})` },
                  { id: 'completed', label: `Completed (${completedGames.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScheduleFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    scheduleFilter === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Team Filter Dropdown */}
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="sr-only">Filter by team</span>
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="bg-transparent pr-1 font-semibold text-slate-800 focus:outline-none"
              >
                <option value="all">All Teams</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="space-y-8">
          {(scheduleFilter === 'all' || scheduleFilter === 'upcoming') && (
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <Calendar className="h-4 w-4 text-[#C81E32]" />
                <span>Upcoming Matchups ({upcomingGames.length})</span>
              </div>
              {upcomingGames.length > 0 ? (
                <div className="grid gap-3.5 md:grid-cols-2">
                  {upcomingGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      showSportBadge={false}
                      highlightTeamId={teamFilter !== 'all' ? teamFilter : undefined}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  No upcoming {sport.name.toLowerCase()} games match this filter.
                </div>
              )}
            </div>
          )}

          {(scheduleFilter === 'all' || scheduleFilter === 'completed') && (
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <Trophy className="h-4 w-4 text-slate-400" />
                <span>Completed Results ({completedGames.length})</span>
              </div>
              {completedGames.length > 0 ? (
                <div className="grid gap-3.5 md:grid-cols-2">
                  {completedGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      showSportBadge={false}
                      highlightTeamId={teamFilter !== 'all' ? teamFilter : undefined}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  No completed {sport.name.toLowerCase()} results match this filter.
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
