import {
  Calendar,
  Check,
  Clock,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLeague } from '../context/LeagueContext';
import {
  filterAttendanceRoster,
  getTeamGoingCount,
  sortAttendanceRoster,
} from '../lib/attendance';
import type { AttendanceRosterItem } from '../lib/attendance';
import { formatGameDate, formatGameTime } from '../lib/format';
import { getSportById, getTeamById } from '../lib/standings';
import type { Team } from '../types/league';
import { SportIcon } from './SportIcon';
import { TeamBadge } from './TeamBadge';

interface TeamAttendanceColumnProps {
  team: Team;
  sideLabel: 'Home' | 'Away';
  items: AttendanceRosterItem[];
  totalGoing: number;
  goingOnly: boolean;
  onToggleMember: (memberId: string) => void;
}

function TeamAttendanceColumn({
  team,
  sideLabel,
  items,
  totalGoing,
  goingOnly,
  onToggleMember,
}: TeamAttendanceColumnProps) {
  const visibleItems = goingOnly ? items.filter((item) => item.isGoing) : items;
  const goingItems = visibleItems.filter((item) => item.isGoing);
  const uncheckedItems = visibleItems.filter((item) => !item.isGoing);

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: team.color }} />

      {/* Team Column Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <TeamBadge team={team} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-display text-lg leading-none font-extrabold text-slate-950 uppercase">
                {team.name}
              </h3>
              <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 uppercase">
                {sideLabel}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500">
              {team.roster.length} rostered
            </div>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
            totalGoing > 0
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'bg-slate-200/80 text-slate-600'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          <span>{totalGoing} Going</span>
        </span>
      </div>

      {/* Scrollable Roster List */}
      <div className="max-h-[48vh] min-h-[260px] flex-1 overflow-y-auto p-3 sm:max-h-[52vh]">
        {visibleItems.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-4 text-center">
            <Users className="h-6 w-6 text-slate-300" />
            <p className="mt-2 text-xs font-semibold text-slate-500">
              {goingOnly
                ? `No one from ${team.name} marked going yet.`
                : 'No players match your search.'}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {goingItems.length > 0 && (
              <>
                <div className="flex items-center justify-between px-1 pb-0.5 text-[10px] font-extrabold tracking-wider text-emerald-700 uppercase">
                  <span>Going ({goingItems.length})</span>
                </div>
                {goingItems.map(({ member }) => (
                  <PlayerCheckboxRow
                    key={member.id}
                    firstName={member.firstName}
                    lastName={member.lastName}
                    year={member.year}
                    role={member.role}
                    isGoing
                    onToggle={() => onToggleMember(member.id)}
                  />
                ))}
              </>
            )}

            {uncheckedItems.length > 0 && (
              <>
                {goingItems.length > 0 && (
                  <div className="flex items-center justify-between px-1 pt-2.5 pb-0.5 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                    <span>Roster ({uncheckedItems.length})</span>
                  </div>
                )}
                {uncheckedItems.map(({ member }) => (
                  <PlayerCheckboxRow
                    key={member.id}
                    firstName={member.firstName}
                    lastName={member.lastName}
                    year={member.year}
                    role={member.role}
                    isGoing={false}
                    onToggle={() => onToggleMember(member.id)}
                  />
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface PlayerCheckboxRowProps {
  firstName: string;
  lastName: string;
  year: string;
  role?: string;
  isGoing: boolean;
  onToggle: () => void;
}

function PlayerCheckboxRow({
  firstName,
  lastName,
  year,
  role,
  isGoing,
  onToggle,
}: PlayerCheckboxRowProps) {
  const fullName = `${firstName} ${lastName}`;

  return (
    <label
      className={`group flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-all select-none ${
        isGoing
          ? 'border-emerald-300 bg-emerald-50/90 shadow-2xs ring-1 ring-emerald-200/80 hover:bg-emerald-50'
          : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/80'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <input
          type="checkbox"
          checked={isGoing}
          onChange={onToggle}
          aria-label={`Mark ${fullName} as going`}
          className="sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            isGoing
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white text-transparent group-hover:border-slate-400'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </span>

        <div className="min-w-0">
          <div
            className={`truncate text-sm leading-tight ${
              isGoing ? 'font-bold text-emerald-950' : 'font-semibold text-slate-800'
            }`}
          >
            {fullName}
          </div>
          {role && role !== 'Member' && (
            <div
              className={`text-[10px] font-bold ${
                isGoing ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {role}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isGoing && (
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
            Going
          </span>
        )}
        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
            isGoing
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {year}
        </span>
      </div>
    </label>
  );
}

export function GameAttendanceModal() {
  const {
    config,
    games,
    teams,
    sports,
    attendance,
    activeAttendanceGameId,
    toggleGameAttendance,
    closeGameAttendance,
  } = useLeague();

  const [search, setSearch] = useState('');
  const [goingOnly, setGoingOnly] = useState(false);
  const [mobileSide, setMobileSide] = useState<'home' | 'away'>('home');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const game = useMemo(
    () =>
      activeAttendanceGameId
        ? games.find((g) => g.id === activeAttendanceGameId) ?? null
        : null,
    [activeAttendanceGameId, games]
  );

  const sport = game ? getSportById(game.sportId, sports) : undefined;
  const homeTeam = game ? getTeamById(game.homeTeamId, teams) : undefined;
  const awayTeam = game ? getTeamById(game.awayTeamId, teams) : undefined;

  // Reset local search/tab state whenever a different game is opened
  useEffect(() => {
    if (activeAttendanceGameId) {
      setSearch('');
      setGoingOnly(false);
      setMobileSide('home');
    }
  }, [activeAttendanceGameId]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!game) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGameAttendance();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [game, closeGameAttendance]);

  const goingSet = useMemo(
    () => new Set(game ? attendance[game.id] ?? [] : []),
    [attendance, game]
  );

  const homeSorted = useMemo(
    () => (homeTeam ? sortAttendanceRoster(homeTeam.roster, goingSet) : []),
    [homeTeam, goingSet]
  );
  const awaySorted = useMemo(
    () => (awayTeam ? sortAttendanceRoster(awayTeam.roster, goingSet) : []),
    [awayTeam, goingSet]
  );

  const homeFiltered = useMemo(
    () => filterAttendanceRoster(homeSorted, search),
    [homeSorted, search]
  );
  const awayFiltered = useMemo(
    () => filterAttendanceRoster(awaySorted, search),
    [awaySorted, search]
  );

  if (!game || !sport || !homeTeam || !awayTeam) return null;

  const homeGoingCount = getTeamGoingCount(homeTeam, goingSet);
  const awayGoingCount = getTeamGoingCount(awayTeam, goingSet);
  const totalGoing = homeGoingCount + awayGoingCount;
  const isSearching = search.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeGameAttendance();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-slate-50 shadow-2xl sm:rounded-2xl">
        {/* Top Dark Matchup Header */}
        <div className="relative shrink-0 bg-slate-950 px-4 py-4 text-white sm:px-6 sm:py-5">
          <div className="athletic-grid absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-bold"
                  style={{
                    backgroundColor: `${sport.accentColor}30`,
                    color: '#FFFFFF',
                  }}
                >
                  <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
                  <span>{sport.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatGameDate(game.date, config.asOfDate)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {formatGameTime(game.time)}
                </span>
                <span className="hidden items-center gap-1 text-slate-300 sm:inline-flex">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {game.location}
                </span>
              </div>

              <button
                type="button"
                onClick={closeGameAttendance}
                aria-label="Close attendance view"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="attendance-modal-title"
                  className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase sm:text-3xl"
                >
                  {homeTeam.name} vs {awayTeam.name} · Attendance
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  No login needed — check your name to mark yourself as going.
                </p>
              </div>

              <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30 sm:self-auto">
                <UserCheck className="h-3.5 w-3.5" />
                <span className="tabular-nums">{totalGoing} Total Going</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player name..."
                aria-label="Search player name"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-9 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setGoingOnly((v) => !v)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                goingOnly
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Going Only ({totalGoing})</span>
            </button>
          </div>

          {/* Mobile Team Tabs */}
          <div className="mt-3 grid grid-cols-2 gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileSide('home')}
              className={`flex items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                mobileSide === 'home'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: homeTeam.color }}
                />
                <span className="truncate">{homeTeam.shortName}</span>
              </span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                  mobileSide === 'home'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isSearching ? `${homeFiltered.length} match` : `${homeGoingCount} going`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileSide('away')}
              className={`flex items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                mobileSide === 'away'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: awayTeam.color }}
                />
                <span className="truncate">{awayTeam.shortName}</span>
              </span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                  mobileSide === 'away'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isSearching ? `${awayFiltered.length} match` : `${awayGoingCount} going`}
              </span>
            </button>
          </div>
        </div>

        {/* Rosters Area: Side-by-side on Desktop, Tabbed on Mobile */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Desktop 2-column side-by-side */}
          <div className="hidden gap-4 md:grid md:grid-cols-2">
            <TeamAttendanceColumn
              team={homeTeam}
              sideLabel="Home"
              items={homeFiltered}
              totalGoing={homeGoingCount}
              goingOnly={goingOnly}
              onToggleMember={(memberId) => toggleGameAttendance(game.id, memberId)}
            />
            <TeamAttendanceColumn
              team={awayTeam}
              sideLabel="Away"
              items={awayFiltered}
              totalGoing={awayGoingCount}
              goingOnly={goingOnly}
              onToggleMember={(memberId) => toggleGameAttendance(game.id, memberId)}
            />
          </div>

          {/* Mobile active team column */}
          <div className="md:hidden">
            {mobileSide === 'home' ? (
              <TeamAttendanceColumn
                team={homeTeam}
                sideLabel="Home"
                items={homeFiltered}
                totalGoing={homeGoingCount}
                goingOnly={goingOnly}
                onToggleMember={(memberId) => toggleGameAttendance(game.id, memberId)}
              />
            ) : (
              <TeamAttendanceColumn
                team={awayTeam}
                sideLabel="Away"
                items={awayFiltered}
                totalGoing={awayGoingCount}
                goingOnly={goingOnly}
                onToggleMember={(memberId) => toggleGameAttendance(game.id, memberId)}
              />
            )}

            {/* Helpful cross-team search hint on mobile if matches exist on the other tab */}
            {isSearching &&
              mobileSide === 'home' &&
              homeFiltered.length === 0 &&
              awayFiltered.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileSide('away')}
                  className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Found {awayFiltered.length} match{awayFiltered.length === 1 ? '' : 'es'} on{' '}
                  {awayTeam.name} → Switch Tab
                </button>
              )}
            {isSearching &&
              mobileSide === 'away' &&
              awayFiltered.length === 0 &&
              homeFiltered.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileSide('home')}
                  className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Found {homeFiltered.length} match{homeFiltered.length === 1 ? '' : 'es'} on{' '}
                  {homeTeam.name} → Switch Tab
                </button>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
