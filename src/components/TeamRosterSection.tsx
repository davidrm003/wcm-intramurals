import { Award, Search, Shield, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CLASS_YEARS } from '../types/league';
import type { ClassYear, Team } from '../types/league';

interface TeamRosterSectionProps {
  team: Team;
}

type SortMode = 'lastName' | 'firstName' | 'year';

const YEAR_BADGE_STYLES: Record<ClassYear, string> = {
  '1st Year': 'bg-sky-50 text-sky-800 ring-sky-200/80',
  '2nd Year': 'bg-emerald-50 text-emerald-800 ring-emerald-200/80',
  '3rd Year': 'bg-amber-50 text-amber-800 ring-amber-200/80',
  '4th Year': 'bg-violet-50 text-violet-800 ring-violet-200/80',
  'Post-4th': 'bg-slate-100 text-slate-700 ring-slate-200',
};

const YEAR_ORDER: Record<ClassYear, number> = {
  '1st Year': 1,
  '2nd Year': 2,
  '3rd Year': 3,
  '4th Year': 4,
  'Post-4th': 5,
};

export function TeamRosterSection({ team }: TeamRosterSectionProps) {
  const [selectedYear, setSelectedYear] = useState<'all' | ClassYear>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('lastName');

  const leaders = useMemo(
    () => team.roster.filter((m) => m.role === 'House Leader'),
    [team.roster]
  );

  const admins = useMemo(
    () => team.roster.filter((m) => m.role === 'House Admin'),
    [team.roster]
  );

  const countsByYear = useMemo(() => {
    const counts: Record<ClassYear, number> = {
      '1st Year': 0,
      '2nd Year': 0,
      '3rd Year': 0,
      '4th Year': 0,
      'Post-4th': 0,
    };
    for (const member of team.roster) {
      counts[member.year] = (counts[member.year] ?? 0) + 1;
    }
    return counts;
  }, [team.roster]);

  const filteredRoster = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = team.roster.filter((member) => {
      if (selectedYear !== 'all' && member.year !== selectedYear) return false;
      if (q) {
        const full = `${member.firstName} ${member.lastName}`.toLowerCase();
        const rev = `${member.lastName}, ${member.firstName}`.toLowerCase();
        if (!full.includes(q) && !rev.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'firstName') {
        return (
          a.firstName.localeCompare(b.firstName) ||
          a.lastName.localeCompare(b.lastName)
        );
      }
      if (sortBy === 'year') {
        return (
          YEAR_ORDER[a.year] - YEAR_ORDER[b.year] ||
          a.lastName.localeCompare(b.lastName) ||
          a.firstName.localeCompare(b.firstName)
        );
      }
      return (
        a.lastName.localeCompare(b.lastName) ||
        a.firstName.localeCompare(b.firstName)
      );
    });
  }, [team.roster, selectedYear, search, sortBy]);

  return (
    <section className="mt-8 space-y-6" aria-labelledby="team-roster-heading">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2
            id="team-roster-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase sm:text-3xl"
          >
            {team.name} House Roster
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {team.roster.length} rostered members across all class years
          </p>
        </div>
      </div>

      {/* Leadership Spotlight */}
      {(leaders.length > 0 || admins.length > 0) && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {leaders.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  <span>House Leaders</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {leaders.map((leader) => (
                    <span
                      key={leader.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-900 ring-1 ring-slate-200/80"
                    >
                      <span>
                        {leader.firstName} {leader.lastName}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        · {leader.year}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {admins.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  <Shield className="h-3.5 w-3.5 text-slate-500" />
                  <span>House Admin</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {admins.map((admin) => (
                    <span
                      key={admin.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-900 ring-1 ring-slate-200/80"
                    >
                      <span>
                        {admin.firstName} {admin.lastName}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        · {admin.year}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              selectedYear === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({team.roster.length})
          </button>
          {CLASS_YEARS.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {yr} ({countsByYear[yr]})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roster..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
            <span className="text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none"
            >
              <option value="lastName">Last Name</option>
              <option value="firstName">First Name</option>
              <option value="year">Class Year</option>
            </select>
          </label>
        </div>
      </div>

      {/* Roster Grid */}
      {filteredRoster.length > 0 ? (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRoster.map((member) => {
            const initials = `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
            return (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 transition-colors hover:border-slate-300"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold"
                    style={{
                      backgroundColor: `${team.color}16`,
                      color: team.color,
                    }}
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {member.firstName} {member.lastName}
                    </div>
                    {member.role && member.role !== 'Member' && (
                      <div className="text-[11px] font-bold text-amber-700">
                        {member.role}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ${YEAR_BADGE_STYLES[member.year]}`}
                >
                  {member.year}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Users className="mx-auto h-7 w-7 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            No roster members match that filter.
          </p>
        </div>
      )}
    </section>
  );
}
