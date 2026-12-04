import { RotateCcw, Sliders, Sparkles, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import { useLeague } from '../../context/LeagueContext';
import { formatCupPoints, formatOrdinal } from '../../lib/format';
import { computeOverallStandings, getEffectiveCupPoints } from '../../lib/standings';
import type { Sport } from '../../types/league';
import { RankBadge } from '../RankBadge';
import { SportIcon } from '../SportIcon';
import { TeamBadge } from '../TeamBadge';

interface AdminScoringTabProps {
  onNotify: (message: string) => void;
}

const PRESETS: { label: string; make: (count: number) => number[] }[] = [
  {
    label: 'Standard (100 → 20)',
    make: (count) => {
      const base = [100, 80, 65, 50, 35, 20, 10, 5];
      return Array.from({ length: count }, (_, i) => base[i] ?? Math.max(0, 5 - (i - 7) * 5));
    },
  },
  {
    label: 'Top-Heavy (120 → 15)',
    make: (count) => {
      const base = [120, 90, 65, 45, 30, 15, 10, 5];
      return Array.from({ length: count }, (_, i) => base[i] ?? Math.max(0, 5 - (i - 7) * 5));
    },
  },
  {
    label: 'Even Steps',
    make: (count) =>
      Array.from({ length: count }, (_, i) => Math.max(0, (count - i) * 15)),
  },
];

export function AdminScoringTab({ onNotify }: AdminScoringTabProps) {
  const {
    config,
    teams,
    sports,
    games,
    updateDefaultCupPoints,
    applyDefaultCupPointsToAllSports,
    updateSportCupPoints,
    updateSport,
  } = useLeague();

  const teamCount = Math.max(teams.length, 1);

  const normalizedDefaultPoints = useMemo(
    () =>
      Array.from(
        { length: teamCount },
        (_, i) => config.cupPointsByRank[i] ?? 0
      ),
    [config.cupPointsByRank, teamCount]
  );

  const liveOverall = useMemo(
    () => computeOverallStandings(teams, sports, games, config.cupPointsByRank),
    [teams, sports, games, config.cupPointsByRank]
  );

  const handleDefaultTierChange = (rankIndex: number, raw: string) => {
    const num = raw === '' ? 0 : Math.max(0, Number(raw));
    if (Number.isNaN(num)) return;
    const next = [...normalizedDefaultPoints];
    next[rankIndex] = num;
    updateDefaultCupPoints(next);
  };

  const handleSportTierChange = (sport: Sport, rankIndex: number, raw: string) => {
    const num = raw === '' ? 0 : Math.max(0, Number(raw));
    if (Number.isNaN(num)) return;
    const current = getEffectiveCupPoints(sport, normalizedDefaultPoints);
    const next = Array.from({ length: teamCount }, (_, i) => current[i] ?? 0);
    next[rankIndex] = num;
    updateSportCupPoints(sport.id, next);
  };

  const handleScaleSport = (sport: Sport, multiplier: number) => {
    const next = normalizedDefaultPoints.map((pts) => Math.round(pts * multiplier));
    updateSportCupPoints(sport.id, next);
    onNotify(`${sport.name} Cup points scaled to ${multiplier}× default.`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
          {config.cupName} Points &amp; Scoring Rules
        </h2>
        <p className="text-sm text-slate-500">
          Set how many overall league points each finishing rank earns — globally across all
          sports or customized per sport (e.g., weighting Basketball higher than Dodgeball).
          Changes recalculate the entire site immediately.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* League Default Cup Points */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
                    League Default Points by Placement
                  </h3>
                  <p className="text-xs text-slate-500">
                    Used by any sport without custom weights
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  applyDefaultCupPointsToAllSports();
                  onNotify('Applied league default Cup points to all sports.');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Apply to All Sports</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {normalizedDefaultPoints.map((pts, idx) => (
                <label
                  key={idx}
                  className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                >
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    {formatOrdinal(idx + 1)} Place
                  </span>
                  <div className="mt-1 flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={pts}
                      onChange={(e) => handleDefaultTierChange(idx, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-display text-lg font-extrabold text-slate-950 tabular-nums focus:border-slate-900 focus:outline-none"
                    />
                    <span className="text-xs font-semibold text-slate-400">pts</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Presets:
              </span>
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    updateDefaultCupPoints(preset.make(teamCount));
                    onNotify(`Applied "${preset.label}" default point curve.`);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          {/* Per-Sport Custom Cup Points & Match Scoring */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#C81E32]" />
              <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
                Per-Sport Standing Points &amp; Match Rules
              </h3>
            </div>

            {sports.map((sport) => {
              const isCustom = Boolean(
                sport.cupPointsByRank && sport.cupPointsByRank.length > 0
              );
              const effective = getEffectiveCupPoints(sport, normalizedDefaultPoints);
              const tiers = Array.from(
                { length: teamCount },
                (_, i) => effective[i] ?? 0
              );

              return (
                <div
                  key={sport.id}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
                >
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: sport.accentColor }}
                  />
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${sport.accentColor}15`,
                            color: sport.accentColor,
                          }}
                        >
                          <SportIcon sportId={sport.id} className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-xl font-extrabold text-slate-950 uppercase">
                              {sport.name}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                isCustom
                                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {isCustom ? 'Custom Weights' : 'Using Default'}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            {sport.format} · 1st place currently worth{' '}
                            <strong className="text-slate-700">{tiers[0]} Cup pts</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleScaleSport(sport, 1.5)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                          title="Set to 1.5x default Cup points"
                        >
                          1.5× Major
                        </button>
                        <button
                          type="button"
                          onClick={() => handleScaleSport(sport, 0.75)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                          title="Set to 0.75x default Cup points"
                        >
                          0.75× Minor
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => {
                              updateSportCupPoints(sport.id, undefined);
                              onNotify(`${sport.name} reset to league default Cup points.`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Editable Placement Inputs */}
                    <div
                      className={`mt-4 grid gap-2 ${
                        tiers.length <= 6
                          ? 'grid-cols-3 sm:grid-cols-6'
                          : 'grid-cols-4 sm:grid-cols-8'
                      }`}
                    >
                      {tiers.map((pts, idx) => (
                        <label key={idx} className="flex flex-col">
                          <span className="text-center text-[10px] font-bold text-slate-400 uppercase">
                            {formatOrdinal(idx + 1)}
                          </span>
                          <input
                            type="number"
                            min={0}
                            step={5}
                            aria-label={`${sport.name} ${formatOrdinal(idx + 1)} place Cup points`}
                            value={pts}
                            onChange={(e) =>
                              handleSportTierChange(sport, idx, e.target.value)
                            }
                            className={`mt-1 w-full rounded-lg border px-1.5 py-1.5 text-center font-display text-base font-extrabold tabular-nums focus:border-slate-900 focus:outline-none ${
                              isCustom
                                ? 'border-rose-200 bg-rose-50/40 text-slate-950'
                                : 'border-slate-200 bg-slate-50/60 text-slate-800'
                            }`}
                          />
                        </label>
                      ))}
                    </div>

                    {/* Division Standings Scoring Rules */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs">
                      <span className="font-bold tracking-wider text-slate-400 uppercase">
                        Match Points:
                      </span>
                      <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <span>Win</span>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={sport.pointsForWin}
                          onChange={(e) =>
                            updateSport(sport.id, {
                              pointsForWin: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-14 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center font-bold tabular-nums"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={sport.allowsTies}
                          onChange={(e) =>
                            updateSport(sport.id, {
                              allowsTies: e.target.checked,
                              pointsForTie: e.target.checked
                                ? Math.max(1, sport.pointsForTie)
                                : 0,
                            })
                          }
                          className="h-3.5 w-3.5 rounded accent-slate-900"
                        />
                        <span>Allow Ties</span>
                      </label>
                      {sport.allowsTies && (
                        <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                          <span>Tie</span>
                          <input
                            type="number"
                            min={0}
                            max={10}
                            value={sport.pointsForTie}
                            onChange={(e) =>
                              updateSport(sport.id, {
                                pointsForTie: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-14 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center font-bold tabular-nums"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        {/* Live Overall Cup Impact Preview */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="bg-slate-950 px-5 py-4 text-white">
              <div className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                Live Recalculation Preview
              </div>
              <h3 className="mt-0.5 font-display text-2xl font-extrabold uppercase">
                {config.cupName} Standings
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Updates live as you edit any point tier
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {liveOverall.map((row) => (
                <div
                  key={row.teamId}
                  className="flex items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <RankBadge rank={row.rank} isTied={row.isTiedRank} size="sm" />
                    <TeamBadge team={row.team} size="xs" />
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {row.team.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-display text-xl font-extrabold text-slate-950 tabular-nums">
                    {formatCupPoints(row.totalCupPoints)}
                    <span className="ml-0.5 text-xs font-semibold text-slate-400">p</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
