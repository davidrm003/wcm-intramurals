import { ArrowRight, Trophy, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FormPills } from '../components/FormPills';
import { RankBadge } from '../components/RankBadge';
import { TeamBadge } from '../components/TeamBadge';
import { useLeague } from '../context/LeagueContext';
import {
  formatCupPoints,
  formatOrdinal,
  formatRecord,
  formatWinPct,
  getTeamLeadersLabel,
} from '../lib/format';
import { computeOverallStandings, getSportById } from '../lib/standings';

export function TeamsDirectoryPage() {
  const { config, teams, sports, games } = useLeague();
  const standings = useMemo(
    () => computeOverallStandings(teams, sports, games, config.cupPointsByRank),
    [teams, sports, games, config.cupPointsByRank]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-wider text-[#C81E32] uppercase">
            {config.season} Houses &amp; Standings
          </span>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-slate-950 uppercase">
            Intramural Teams
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            Select any house to inspect its full multi-sport schedule, per-sport
            rankings, and complete house roster.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          Back to Overall Standings
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-2">
        {standings.map((row) => {
          const bestSport = row.bestSportId
            ? getSportById(row.bestSportId, sports)
            : undefined;
          const bestSportRow = row.bestSportId
            ? row.sportStandings[row.bestSportId]
            : undefined;
          const leadersLabel = getTeamLeadersLabel(row.team);

          return (
            <div
              key={row.teamId}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-md"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: row.team.color }}
              />

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <TeamBadge team={row.team} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <RankBadge rank={row.rank} isTied={row.isTiedRank} size="sm" />
                        <Link
                          to={`/teams/${row.teamId}`}
                          className="truncate font-display text-2xl leading-none font-extrabold tracking-tight text-slate-950 uppercase hover:text-[#C81E32]"
                        >
                          {row.team.name}
                        </Link>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-500">
                        <span className="truncate">{row.team.affiliation}</span>
                        <span className="text-slate-300">·</span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-slate-500">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {row.team.roster.length} members
                        </span>
                      </div>
                      <div
                        className="mt-0.5 truncate text-xs text-slate-400"
                        title={`Leaders: ${leadersLabel}`}
                      >
                        Leaders: {leadersLabel}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="font-display text-3xl leading-none font-extrabold text-slate-950 tabular-nums">
                      {formatCupPoints(row.totalCupPoints)}
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Cup Pts
                    </div>
                  </div>
                </div>

                {/* Key Stats Strip */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/60">
                  <div>
                    <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Overall
                    </div>
                    <div className="mt-0.5 font-display text-lg font-extrabold text-slate-900 tabular-nums">
                      {formatRecord(row.totalWins, row.totalLosses, row.totalTies)}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {formatWinPct(row.overallWinPct)} win %
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Best Sport
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-slate-900">
                      {bestSport?.name ?? '—'}
                    </div>
                    {bestSportRow && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                        <Trophy className="h-3 w-3" />
                        {formatOrdinal(bestSportRow.rank, bestSportRow.isTiedRank)}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end justify-between">
                    <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Last 5
                    </div>
                    <FormPills results={row.recentForm} />
                  </div>
                </div>

                {/* Compact Per-Sport Placements */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {sports.map((sport) => {
                    const s = row.sportStandings[sport.id];
                    if (!s) return null;
                    return (
                      <Link
                        key={sport.id}
                        to={`/sports/${sport.id}`}
                        className="rounded-lg border border-slate-100 bg-slate-50/70 px-2 py-1.5 text-center transition-colors hover:border-slate-300 hover:bg-white"
                      >
                        <div className="truncate text-[10px] font-semibold text-slate-500">
                          {sport.shortName}
                        </div>
                        <div
                          className={`mt-0.5 text-xs font-extrabold tabular-nums ${
                            s.rank === 1
                              ? 'text-amber-700'
                              : s.rank <= 3
                                ? 'text-emerald-700'
                                : 'text-slate-700'
                          }`}
                        >
                          #{s.rank}
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-auto pt-5">
                  <Link
                    to={`/teams/${row.teamId}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E32]"
                  >
                    <span>View Schedule, Rankings &amp; Roster</span>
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
