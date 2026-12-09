import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { RankBadge } from '../components/RankBadge';
import { SportIcon } from '../components/SportIcon';
import { TeamBadge } from '../components/TeamBadge';
import { useLeague } from '../context/LeagueContext';
import {
  formatCompactDate,
  formatGameTime,
  formatRecord,
  formatSignedNumber,
} from '../lib/format';
import {
  compareGamesChronological,
  computeAllSportStandings,
  getTeamById,
} from '../lib/standings';

export function SportsDirectoryPage() {
  const { config, teams, sports, games } = useLeague();
  const allStandings = useMemo(
    () => computeAllSportStandings(sports, teams, games, config.cupPointsByRank),
    [sports, teams, games, config.cupPointsByRank]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-wider text-[#C81E32] uppercase">
            {config.season} Sports Directory
          </span>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-slate-950 uppercase">
            All Intramural Sports
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            Select any sport to view full division standings, sport-specific differentials,
            game results, and upcoming court or field assignments.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          Back to Overall Standings
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sports.map((sport) => {
          const standings = allStandings[sport.id] ?? [];
          const topThree = standings.slice(0, 3);
          const sportGames = games.filter((g) => g.sportId === sport.id);
          const completedCount = sportGames.filter((g) => g.status === 'completed').length;
          const nextGame = sportGames
            .filter((g) => g.status === 'upcoming')
            .sort(compareGamesChronological)[0];
          const nextHome = nextGame ? getTeamById(nextGame.homeTeamId, teams) : undefined;
          const nextAway = nextGame ? getTeamById(nextGame.awayTeamId, teams) : undefined;
          const hasCustomCupPts = Boolean(
            sport.cupPointsByRank && sport.cupPointsByRank.length > 0
          );

          return (
            <div
              key={sport.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: sport.accentColor }}
              />

              <div className="flex flex-1 flex-col p-5">
                {/* Sport Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${sport.accentColor}15`,
                        color: sport.accentColor,
                      }}
                    >
                      <SportIcon sportId={sport.id} className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/sports/${sport.id}`}
                          className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase hover:text-[#C81E32]"
                        >
                          {sport.name}
                        </Link>
                        {hasCustomCupPts && (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 uppercase">
                            Custom Cup Pts
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-500">
                        {sport.format} · {sport.scheduleCadence}
                      </div>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                    {completedCount}/{sportGames.length} played
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {sport.description}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sport.venue}</span>
                </div>

                {/* Mini Top-3 Standings */}
                <div className="mt-4 rounded-xl bg-slate-50/90 p-3 ring-1 ring-slate-200/60">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    <span>Current Top 3</span>
                    <span>Record · {sport.statLabels.diffLabel}</span>
                  </div>
                  <div className="space-y-2">
                    {topThree.map((row) => (
                      <div
                        key={row.teamId}
                        className="flex items-center justify-between text-sm"
                      >
                        <Link
                          to={`/teams/${row.teamId}`}
                          className="flex min-w-0 items-center gap-2 hover:text-[#C81E32]"
                        >
                          <RankBadge rank={row.rank} isTied={row.isTiedRank} size="sm" />
                          <TeamBadge team={row.team} size="xs" />
                          <span className="truncate font-semibold text-slate-900">
                            {row.team.name}
                          </span>
                        </Link>
                        <div className="ml-2 flex shrink-0 items-center gap-2.5 text-xs tabular-nums">
                          <span className="font-bold text-slate-800">
                            {formatRecord(
                              row.wins,
                              row.losses,
                              row.ties,
                              sport.allowsTies
                            )}
                          </span>
                          <span
                            className={`w-9 text-right font-semibold ${
                              row.differential > 0
                                ? 'text-emerald-700'
                                : row.differential < 0
                                  ? 'text-rose-600'
                                  : 'text-slate-400'
                            }`}
                          >
                            {formatSignedNumber(row.differential)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Matchup Preview */}
                {nextGame && nextHome && nextAway && (
                  <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs">
                    <div className="flex min-w-0 items-center gap-1.5 text-slate-600">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="font-semibold text-slate-800">Next:</span>
                      <span className="truncate">
                        {nextHome.shortName} vs {nextAway.shortName}
                      </span>
                    </div>
                    <span className="shrink-0 font-medium text-slate-500">
                      {formatCompactDate(nextGame.date, config.asOfDate)} ·{' '}
                      {formatGameTime(nextGame.time)}
                    </span>
                  </div>
                )}

                <div className="mt-5 pt-1">
                  <Link
                    to={`/sports/${sport.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E32]"
                  >
                    <span>Standings & Schedule</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
