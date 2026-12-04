import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FormPills } from '../components/FormPills';
import { GameCard } from '../components/GameCard';
import { RankBadge } from '../components/RankBadge';
import { SportIcon } from '../components/SportIcon';
import { TeamBadge } from '../components/TeamBadge';
import { TeamRosterSection } from '../components/TeamRosterSection';
import { useLeague } from '../context/LeagueContext';
import {
  formatCupPoints,
  formatOrdinal,
  formatRecord,
  formatSignedNumber,
  formatWinPct,
  getTeamLeadersLabel,
} from '../lib/format';
import {
  compareGamesChronological,
  compareGamesReverseChronological,
  computeOverallStandings,
  getGameOutcomeForTeam,
  getSportById,
  getTeamGames,
} from '../lib/standings';
import type { SportId } from '../types/league';

type StatusFilter = 'all' | 'upcoming' | 'completed';
type TeamViewTab = 'schedule' | 'roster';

export function TeamDetailPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { config, teams, sports, games } = useLeague();
  const [activeTab, setActiveTab] = useState<TeamViewTab>('schedule');
  const [sportFilter, setSportFilter] = useState<'all' | SportId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const overallStandings = useMemo(
    () => computeOverallStandings(teams, sports, games, config.cupPointsByRank),
    [teams, sports, games, config.cupPointsByRank]
  );
  const teamStanding = overallStandings.find((r) => r.teamId === teamId);

  const allTeamGames = useMemo(
    () => (teamId ? getTeamGames(teamId, games) : []),
    [teamId, games]
  );

  const filteredBySport = useMemo(
    () =>
      sportFilter === 'all'
        ? allTeamGames
        : allTeamGames.filter((g) => g.sportId === sportFilter),
    [allTeamGames, sportFilter]
  );

  const upcomingGames = useMemo(
    () =>
      filteredBySport
        .filter((g) => g.status === 'upcoming')
        .sort(compareGamesChronological),
    [filteredBySport]
  );

  const completedGames = useMemo(
    () =>
      filteredBySport
        .filter((g) => g.status === 'completed')
        .sort(compareGamesReverseChronological),
    [filteredBySport]
  );

  const filteredCompletedRecord = useMemo(() => {
    if (!teamId) return { w: 0, l: 0, t: 0 };
    let w = 0;
    let l = 0;
    let t = 0;
    for (const g of completedGames) {
      const res = getGameOutcomeForTeam(g, teamId);
      if (res === 'W') w += 1;
      else if (res === 'L') l += 1;
      else if (res === 'T') t += 1;
    }
    return { w, l, t };
  }, [completedGames, teamId]);

  if (!teamStanding) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 uppercase">
          Team Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          We couldn&apos;t find that intramural team.
        </p>
        <Link
          to="/teams"
          className="mt-6 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81E32]"
        >
          View All Teams
        </Link>
      </div>
    );
  }

  const { team } = teamStanding;
  const bestSport = teamStanding.bestSportId
    ? getSportById(teamStanding.bestSportId, sports)
    : undefined;
  const bestSportStanding = teamStanding.bestSportId
    ? teamStanding.sportStandings[teamStanding.bestSportId]
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Team Switcher Pill Strip */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        {teams.map((t) => {
          const active = t.id === team.id;
          return (
            <Link
              key={t.id}
              to={`/teams/${t.id}`}
              onClick={() => {
                setSportFilter('all');
                setStatusFilter('all');
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: t.color }}
              />
              <span>{t.shortName}</span>
            </Link>
          );
        })}
      </div>

      {/* Team Hero Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="h-2 w-full" style={{ backgroundColor: team.color }} />
        <div className="p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <TeamBadge team={team} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-3xl leading-none font-extrabold tracking-tight text-slate-950 uppercase sm:text-4xl">
                    {team.name}
                  </h1>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    {formatOrdinal(teamStanding.rank, teamStanding.isTiedRank)} Overall
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-500">
                  {team.affiliation} · &ldquo;{team.motto}&rdquo;
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    Leaders: <strong className="text-slate-700">{getTeamLeadersLabel(team)}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('roster')}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#C81E32] hover:underline"
                  >
                    <Users className="h-3.5 w-3.5" />
                    {team.roster.length} Rostered Members
                  </button>
                  <span className="inline-flex items-center gap-1.5">
                    Last 5: <FormPills results={teamStanding.recentForm} />
                  </span>
                </div>
              </div>
            </div>

            {/* KPI Tiles */}
            <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
              <div className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  {config.cupName}
                </div>
                <div className="mt-1 font-display text-2xl leading-none font-extrabold text-slate-950 tabular-nums">
                  {formatCupPoints(teamStanding.totalCupPoints)}
                  <span className="ml-1 text-xs font-semibold text-slate-400">pts</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Overall Record
                </div>
                <div className="mt-1 font-display text-2xl leading-none font-extrabold text-slate-950 tabular-nums">
                  {formatRecord(
                    teamStanding.totalWins,
                    teamStanding.totalLosses,
                    teamStanding.totalTies
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Win Pct
                </div>
                <div className="mt-1 font-display text-2xl leading-none font-extrabold text-emerald-700 tabular-nums">
                  {formatWinPct(teamStanding.overallWinPct)}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Best Sport
                </div>
                <div className="mt-1 truncate text-sm font-bold text-slate-900">
                  {bestSport?.shortName ?? '—'}
                </div>
                {bestSportStanding && (
                  <div className="text-[11px] font-bold text-amber-700">
                    {formatOrdinal(bestSportStanding.rank, bestSportStanding.isTiedRank)} ·{' '}
                    {formatCupPoints(bestSportStanding.cupPoints)}p
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Primary Section Tabs: Standings & Schedule | House Roster */}
          <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'schedule'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-950'
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Standings &amp; Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'roster'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-950'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>House Roster ({team.roster.length})</span>
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'roster' ? (
        <TeamRosterSection team={team} />
      ) : (
        <>
          {/* Per-Sport Rankings Breakdown */}
          <section className="mt-8" aria-labelledby="team-sport-rankings-heading">
            <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="team-sport-rankings-heading"
                  className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase"
                >
                  Per-Sport Standings Breakdown
                </h2>
                <p className="text-sm text-slate-500">
                  Click any sport card to filter the schedule below, or open the full sport table
                </p>
              </div>
              {sportFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSportFilter('all')}
                  className="text-xs font-semibold text-[#C81E32] hover:text-rose-800"
                >
                  Clear sport filter
                </button>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {sports.map((sport) => {
                const s = teamStanding.sportStandings[sport.id];
                if (!s) return null;
                const isSelected = sportFilter === sport.id;

                return (
                  <div
                    key={sport.id}
                    className={`rounded-2xl border bg-white p-4 transition-all ${
                      isSelected
                        ? 'border-slate-900 ring-2 ring-slate-900/10 shadow-sm'
                        : 'border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSportFilter((prev) => (prev === sport.id ? 'all' : sport.id))
                        }
                        className="flex items-center gap-2.5 text-left"
                      >
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `${sport.accentColor}15`,
                            color: sport.accentColor,
                          }}
                        >
                          <SportIcon sportId={sport.id} className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="font-display text-lg leading-tight font-extrabold text-slate-950 uppercase">
                            {sport.name}
                          </div>
                          <div className="text-[11px] font-medium text-slate-400">
                            {isSelected ? 'Filtering schedule' : 'Click to filter'}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <RankBadge rank={s.rank} isTied={s.isTiedRank} size="sm" />
                        <Link
                          to={`/sports/${sport.id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          title={`Open ${sport.name} full standings`}
                          aria-label={`Open ${sport.name} full standings`}
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs tabular-nums">
                      <div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase">
                          Record
                        </div>
                        <div className="mt-0.5 font-bold text-slate-900">
                          {formatRecord(s.wins, s.losses, s.ties, sport.allowsTies)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase">
                          {sport.statLabels.diffLabel}
                        </div>
                        <div
                          className={`mt-0.5 font-bold ${
                            s.differential > 0
                              ? 'text-emerald-700'
                              : s.differential < 0
                                ? 'text-rose-600'
                                : 'text-slate-600'
                          }`}
                        >
                          {formatSignedNumber(s.differential)} {sport.statLabels.unitName}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase">
                          Cup Pts
                        </div>
                        <div className="mt-0.5 font-bold text-slate-900">
                          +{formatCupPoints(s.cupPoints)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Team Multi-Sport Schedule */}
          <section className="mt-10" aria-labelledby="team-schedule-heading">
            <div className="mb-5 flex flex-col justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="team-schedule-heading"
                  className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-3xl"
                >
                  {team.name} Full Schedule
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {sportFilter === 'all'
                    ? `All ${sports.length} sports combined`
                    : `Filtered to ${getSportById(sportFilter, sports)?.name ?? sportFilter}`}{' '}
                  · {upcomingGames.length} upcoming · {completedGames.length} completed (
                  {formatRecord(
                    filteredCompletedRecord.w,
                    filteredCompletedRecord.l,
                    filteredCompletedRecord.t
                  )}
                  )
                </p>
              </div>

              {/* Status Filter Segmented Control */}
              <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 sm:self-auto">
                {(
                  [
                    { id: 'all', label: `All (${filteredBySport.length})` },
                    { id: 'upcoming', label: `Upcoming (${upcomingGames.length})` },
                    { id: 'completed', label: `Completed (${completedGames.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sport Filter Pills */}
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSportFilter('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  sportFilter === 'all'
                    ? 'bg-[#C81E32] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950'
                }`}
              >
                All Sports ({allTeamGames.length})
              </button>
              {sports.map((sport) => {
                const count = allTeamGames.filter((g) => g.sportId === sport.id).length;
                const active = sportFilter === sport.id;
                return (
                  <button
                    key={sport.id}
                    type="button"
                    onClick={() => setSportFilter(sport.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#C81E32] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950'
                    }`}
                  >
                    <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
                    <span>{sport.name}</span>
                    <span className={active ? 'text-rose-200' : 'text-slate-400'}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Filtered Schedule Lists */}
            <div className="space-y-8">
              {(statusFilter === 'all' || statusFilter === 'upcoming') && (
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    <Calendar className="h-4 w-4 text-[#C81E32]" />
                    <span>Upcoming Games ({upcomingGames.length})</span>
                  </div>
                  {upcomingGames.length > 0 ? (
                    <div className="grid gap-3.5 md:grid-cols-2">
                      {upcomingGames.map((game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          highlightTeamId={team.id}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                      No upcoming games for this selection.
                    </div>
                  )}
                </div>
              )}

              {(statusFilter === 'all' || statusFilter === 'completed') && (
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Completed Results ({completedGames.length})</span>
                  </div>
                  {completedGames.length > 0 ? (
                    <div className="grid gap-3.5 md:grid-cols-2">
                      {completedGames.map((game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          highlightTeamId={team.id}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                      No completed results for this selection.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Footer CTA */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span className="text-sm font-semibold text-slate-700">
                  See how {team.name} compares in the overall {config.cupName} standings.
                </span>
              </div>
              <Link
                to="/"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C81E32]"
              >
                Overall Leaderboard
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
