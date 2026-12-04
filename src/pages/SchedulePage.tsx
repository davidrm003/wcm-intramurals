import { CalendarDays, Filter, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GameCard } from '../components/GameCard';
import { SportIcon } from '../components/SportIcon';
import { useLeague } from '../context/LeagueContext';
import { formatGameDate } from '../lib/format';
import {
  compareGamesChronological,
  compareGamesReverseChronological,
} from '../lib/standings';
import type { Game, SportId } from '../types/league';

type StatusTab = 'upcoming' | 'completed' | 'all';

export function SchedulePage() {
  const { config, teams, sports, games } = useLeague();
  const [status, setStatus] = useState<StatusTab>('upcoming');
  const [sportId, setSportId] = useState<'all' | SportId>('all');
  const [teamId, setTeamId] = useState<string>('all');

  const filteredGames = useMemo(() => {
    const list = games.filter((g) => {
      if (status !== 'all' && g.status !== status) return false;
      if (sportId !== 'all' && g.sportId !== sportId) return false;
      if (teamId !== 'all' && g.homeTeamId !== teamId && g.awayTeamId !== teamId) {
        return false;
      }
      return true;
    });

    if (status === 'completed') {
      return [...list].sort(compareGamesReverseChronological);
    }
    return [...list].sort(compareGamesChronological);
  }, [games, status, sportId, teamId]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; games: Game[] }[] = [];
    for (const game of filteredGames) {
      const existing = groups.find((grp) => grp.date === game.date);
      if (existing) {
        existing.games.push(game);
      } else {
        groups.push({ date: game.date, games: [game] });
      }
    }
    return groups;
  }, [filteredGames]);

  const hasFilters = sportId !== 'all' || teamId !== 'all';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-wider text-[#C81E32] uppercase">
            {config.season} Master Calendar
          </span>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-slate-950 uppercase">
            Schedule & Scoreboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Browse every upcoming matchup and official final score across all{' '}
            {sports.length} intramural sports.
          </p>
        </div>

        {/* Status Tabs */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 sm:self-auto">
          {(
            [
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Results' },
              { id: 'all', label: 'All Games' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatus(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                status === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Row */}
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSportId('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              sportId === 'all'
                ? 'bg-[#C81E32] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Sports
          </button>
          {sports.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSportId(s.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                sportId === s.id
                  ? 'bg-[#C81E32] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <SportIcon sportId={s.id} className="h-3.5 w-3.5" />
              <span>{s.shortName}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span className="sr-only">Filter by team</span>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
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

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSportId('all');
                setTeamId('all');
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Grouped Games */}
      {groupedByDate.length > 0 ? (
        <div className="space-y-8">
          {groupedByDate.map(({ date, games: dayGames }) => (
            <section key={date}>
              <div className="mb-3 flex items-center gap-2 border-b border-slate-200/80 pb-2">
                <CalendarDays className="h-4 w-4 text-[#C81E32]" />
                <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                  {formatGameDate(date, config.asOfDate)}
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                  {dayGames.length} {dayGames.length === 1 ? 'game' : 'games'}
                </span>
              </div>

              <div className="grid gap-3.5 md:grid-cols-2">
                {dayGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    highlightTeamId={teamId !== 'all' ? teamId : undefined}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            No games match the selected filters.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching the status tab or clearing your sport/team filters.
          </p>
        </div>
      )}
    </div>
  );
}
