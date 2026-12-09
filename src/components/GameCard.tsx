import { Calendar, Clock, MapPin, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLeague } from '../context/LeagueContext';
import { getGameGoingCount } from '../lib/attendance';
import { formatGameDate, formatGameTime } from '../lib/format';
import { getGameOutcomeForTeam, getSportById, getTeamById } from '../lib/standings';
import type { Game } from '../types/league';
import { SportIcon } from './SportIcon';
import { TeamBadge } from './TeamBadge';

interface GameCardProps {
  game: Game;
  showSportBadge?: boolean;
  highlightTeamId?: string;
  compact?: boolean;
}

export function GameCard({
  game,
  showSportBadge = true,
  highlightTeamId,
  compact = false,
}: GameCardProps) {
  const { config, sports, teams, attendance, openGameAttendance } = useLeague();
  const sport = getSportById(game.sportId, sports);
  const homeTeam = getTeamById(game.homeTeamId, teams);
  const awayTeam = getTeamById(game.awayTeamId, teams);

  if (!sport || !homeTeam || !awayTeam) return null;

  const goingCount = getGameGoingCount(homeTeam, awayTeam, attendance, game.id);

  const isCompleted = game.status === 'completed';
  const isToday = game.date === config.asOfDate;
  const homeWon =
    isCompleted &&
    game.homeScore !== undefined &&
    game.awayScore !== undefined &&
    game.homeScore > game.awayScore;
  const awayWon =
    isCompleted &&
    game.homeScore !== undefined &&
    game.awayScore !== undefined &&
    game.awayScore > game.homeScore;

  const teamOutcome = highlightTeamId ? getGameOutcomeForTeam(game, highlightTeamId) : null;

  return (
    <div
      className={`group overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all hover:border-slate-300 hover:shadow-sm ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      {/* Top Meta Row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {showSportBadge && (
            <Link
              to={`/sports/${sport.id}`}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-semibold transition-opacity hover:opacity-85"
              style={{
                backgroundColor: `${sport.accentColor}14`,
                color: sport.accentColor,
              }}
            >
              <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
              <span>{sport.name}</span>
            </Link>
          )}

          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatGameDate(game.date, config.asOfDate)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatGameTime(game.time)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {highlightTeamId && teamOutcome && (
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase ${
                teamOutcome === 'W'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : teamOutcome === 'L'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                    : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
              }`}
            >
              {teamOutcome === 'W' ? 'Win' : teamOutcome === 'L' ? 'Loss' : 'Tie'}
            </span>
          )}

          {!highlightTeamId && isCompleted && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
              Final
            </span>
          )}

          {!isCompleted && (
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${
                isToday
                  ? 'bg-rose-600 text-white'
                  : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80'
              }`}
            >
              {isToday ? 'Tonight' : 'Upcoming'}
            </span>
          )}
        </div>
      </div>

      {/* Teams & Scoreboard */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
        {/* Home Team */}
        <Link
          to={`/teams/${homeTeam.id}`}
          className={`flex min-w-0 items-center gap-2 rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-slate-50 sm:gap-2.5 ${
            highlightTeamId === homeTeam.id ? 'bg-slate-50/80' : ''
          }`}
        >
          <TeamBadge team={homeTeam} size={compact ? 'xs' : 'sm'} />
          <div className="min-w-0 flex-1">
            <div
              className={`truncate text-xs sm:text-sm ${
                homeWon || highlightTeamId === homeTeam.id
                  ? 'font-bold text-slate-900'
                  : isCompleted
                    ? 'font-medium text-slate-500'
                    : 'font-semibold text-slate-800'
              }`}
            >
              {compact ? homeTeam.shortName : homeTeam.name}
            </div>
            <div className="text-[11px] text-slate-400">Home</div>
          </div>
        </Link>

        {/* Center Score / VS */}
        <div className="flex shrink-0 flex-col items-center justify-center px-0.5 text-center sm:px-1">
          {isCompleted ? (
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 ring-1 ring-slate-200/80 sm:gap-1.5 sm:px-2.5">
              <span
                className={`font-display text-lg leading-none font-extrabold tabular-nums sm:text-xl ${
                  homeWon ? 'text-slate-950' : 'text-slate-400'
                }`}
              >
                {game.homeScore}
              </span>
              <span className="text-xs font-bold text-slate-300">–</span>
              <span
                className={`font-display text-lg leading-none font-extrabold tabular-nums sm:text-xl ${
                  awayWon ? 'text-slate-950' : 'text-slate-400'
                }`}
              >
                {game.awayScore}
              </span>
            </div>
          ) : (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              vs
            </span>
          )}
        </div>

        {/* Away Team */}
        <Link
          to={`/teams/${awayTeam.id}`}
          className={`flex min-w-0 flex-row-reverse items-center gap-2 rounded-lg p-1.5 -m-1.5 text-right transition-colors hover:bg-slate-50 sm:gap-2.5 ${
            highlightTeamId === awayTeam.id ? 'bg-slate-50/80' : ''
          }`}
        >
          <TeamBadge team={awayTeam} size={compact ? 'xs' : 'sm'} />
          <div className="min-w-0 flex-1">
            <div
              className={`truncate text-xs sm:text-sm ${
                awayWon || highlightTeamId === awayTeam.id
                  ? 'font-bold text-slate-900'
                  : isCompleted
                    ? 'font-medium text-slate-500'
                    : 'font-semibold text-slate-800'
              }`}
            >
              {compact ? awayTeam.shortName : awayTeam.name}
            </div>
            <div className="text-[11px] text-slate-400">Away</div>
          </div>
        </Link>
      </div>

      {/* Footer Location, Optional Note & Attendance Trigger */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <span className="inline-flex min-w-0 flex-1 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{game.location}</span>
          {game.note && (
            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
              {game.note}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => openGameAttendance(game.id)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
            goingCount > 0
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200/90 hover:bg-slate-900 hover:text-white hover:ring-slate-900'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          <span className="tabular-nums">
            {goingCount > 0
              ? compact
                ? `${goingCount} Going`
                : `${goingCount} Going · RSVP`
              : compact
                ? 'RSVP'
                : 'Attendance'}
          </span>
        </button>
      </div>
    </div>
  );
}
