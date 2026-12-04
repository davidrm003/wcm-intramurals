import {
  Check,
  Edit3,
  ListPlus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useLeague } from '../../context/LeagueContext';
import { CLASS_YEARS, ROSTER_ROLES } from '../../types/league';
import type { ClassYear, RosterMember, RosterRole } from '../../types/league';

interface AdminRostersTabProps {
  onNotify: (message: string) => void;
}

function parseNameLine(raw: string): { firstName: string; lastName: string } | null {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  // Support "Last, First" or "First Last"
  if (cleaned.includes(',')) {
    const [lastPart, ...rest] = cleaned.split(',');
    const firstPart = rest.join(' ').trim();
    if (firstPart && lastPart.trim()) {
      return { firstName: firstPart, lastName: lastPart.trim() };
    }
  }

  const parts = cleaned.split(' ');
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

export function AdminRostersTab({ onNotify }: AdminRostersTabProps) {
  const {
    teams,
    addRosterMember,
    bulkAddRosterMembers,
    updateRosterMember,
    moveRosterMember,
    deleteRosterMember,
    clearTeamRoster,
  } = useLeague();

  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id ?? '');
  const activeTeam = teams.find((t) => t.id === selectedTeamId) ?? teams[0];

  // Filter & search
  const [yearFilter, setYearFilter] = useState<'all' | ClassYear>('all');
  const [search, setSearch] = useState('');

  // Single member add
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [year, setYear] = useState<ClassYear>('1st Year');
  const [role, setRole] = useState<RosterRole>('Member');

  // Bulk add drawer
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkYear, setBulkYear] = useState<ClassYear>('1st Year');

  // Inline edit name
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editFirst, setEditFirst] = useState('');
  const [editLast, setEditLast] = useState('');

  // Inline confirm delete / clear
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearHouse, setConfirmClearHouse] = useState(false);

  const countsByYear = useMemo(() => {
    const counts: Record<ClassYear, number> = {
      '1st Year': 0,
      '2nd Year': 0,
      '3rd Year': 0,
      '4th Year': 0,
      'Post-4th': 0,
    };
    if (!activeTeam) return counts;
    for (const m of activeTeam.roster) {
      counts[m.year] = (counts[m.year] ?? 0) + 1;
    }
    return counts;
  }, [activeTeam]);

  const filteredMembers = useMemo(() => {
    if (!activeTeam) return [];
    const q = search.trim().toLowerCase();
    return activeTeam.roster.filter((m) => {
      if (yearFilter !== 'all' && m.year !== yearFilter) return false;
      if (q) {
        const full = `${m.firstName} ${m.lastName}`.toLowerCase();
        if (!full.includes(q)) return false;
      }
      return true;
    });
  }, [activeTeam, yearFilter, search]);

  if (!activeTeam) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Create a team first to manage house rosters.
      </div>
    );
  }

  const handleAddSingle = (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;
    addRosterMember(activeTeam.id, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      year,
      role,
    });
    setFirstName('');
    setLastName('');
    onNotify(`Added ${firstName.trim()} ${lastName.trim()} to ${activeTeam.name} House.`);
  };

  const handleBulkSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Split on newlines or commas (unless line contains "Last, First" pattern only on separate lines)
    const rawEntries = bulkText.includes('\n')
      ? bulkText.split(/\r?\n/)
      : bulkText.split(',');
    const parsed = rawEntries
      .map(parseNameLine)
      .filter((x): x is { firstName: string; lastName: string } => x !== null)
      .map((name) => ({
        ...name,
        year: bulkYear,
        role: 'Member' as RosterRole,
      }));

    if (parsed.length === 0) return;
    const added = bulkAddRosterMembers(activeTeam.id, parsed);
    setBulkText('');
    setShowBulkAdd(false);
    onNotify(`Added ${added} members to ${activeTeam.name} House (${bulkYear}).`);
  };

  const startEditName = (member: RosterMember) => {
    setConfirmDeleteId(null);
    setEditingMemberId(member.id);
    setEditFirst(member.firstName);
    setEditLast(member.lastName);
  };

  const saveEditName = (memberId: string) => {
    if (!editFirst.trim()) return;
    updateRosterMember(activeTeam.id, memberId, {
      firstName: editFirst.trim(),
      lastName: editLast.trim(),
    });
    setEditingMemberId(null);
    onNotify('Updated member name.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
            House Rosters Editor
          </h2>
          <p className="text-sm text-slate-500">
            Add, edit, move, or bulk-paste house members and update class years (emails are never stored).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBulkAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#C81E32]"
        >
          {showBulkAdd ? <X className="h-4 w-4" /> : <ListPlus className="h-4 w-4" />}
          <span>{showBulkAdd ? 'Close Bulk Add' : 'Bulk Paste Names'}</span>
        </button>
      </div>

      {/* House Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {teams.map((team) => {
          const active = team.id === activeTeam.id;
          return (
            <button
              key={team.id}
              type="button"
              onClick={() => {
                setSelectedTeamId(team.id);
                setYearFilter('all');
                setSearch('');
                setEditingMemberId(null);
                setConfirmDeleteId(null);
                setConfirmClearHouse(false);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: team.color }}
              />
              <span>{team.name}</span>
              <span className={active ? 'text-slate-300' : 'text-slate-400'}>
                ({team.roster.length})
              </span>
            </button>
          );
        })}
      </div>

      {/* Bulk Paste Panel */}
      {showBulkAdd && (
        <form
          onSubmit={handleBulkSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
                Bulk Add Members to {activeTeam.name} House
              </h3>
              <p className="text-xs text-slate-500">
                Paste names separated by commas or one per line (e.g., &ldquo;Jane Doe, John Smith&rdquo;).
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <span>Assign Year:</span>
              <select
                value={bulkYear}
                onChange={(e) => setBulkYear(e.target.value as ClassYear)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
              >
                {CLASS_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder="Alex Rivera, Jordan Lee, Taylor Chen..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBulkAdd(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C81E32] px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
            >
              <ListPlus className="h-3.5 w-3.5" />
              <span>Add All to {activeTeam.name}</span>
            </button>
          </div>
        </form>
      )}

      {/* Quick Add Single Member Bar */}
      <form
        onSubmit={handleAddSingle}
        className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
      >
        <div className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
          Add Member to {activeTeam.name} House
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_140px_140px_auto]">
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last name *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
          <select
            value={year}
            onChange={(e) => setYear(e.target.value as ClassYear)}
            aria-label="Class year"
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            {CLASS_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RosterRole)}
            aria-label="House role"
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            {ROSTER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C81E32] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-800"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              yearFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({activeTeam.roster.length})
          </button>
          {CLASS_YEARS.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setYearFilter(yr)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                yearFilter === yr
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {yr} ({countsByYear[yr]})
            </button>
          ))}
        </div>

        <div className="relative lg:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTeam.name} roster...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Roster List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-xs font-bold text-slate-500 uppercase">
          <span>
            {activeTeam.name} House · Showing {filteredMembers.length} of{' '}
            {activeTeam.roster.length}
          </span>

          {activeTeam.roster.length > 0 && (
            <div>
              {confirmClearHouse ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-rose-700 normal-case">
                    Clear all {activeTeam.roster.length} members?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearTeamRoster(activeTeam.id);
                      setConfirmClearHouse(false);
                      onNotify(`Cleared ${activeTeam.name} House roster.`);
                    }}
                    className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHouse(false)}
                    className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHouse(true)}
                  className="text-[11px] font-bold text-rose-600 normal-case hover:text-rose-800"
                >
                  Clear {activeTeam.name} Roster
                </button>
              )}
            </div>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {filteredMembers.map((member) => {
            const isEditing = editingMemberId === member.id;
            const isDeleting = confirmDeleteId === member.id;

            return (
              <div
                key={member.id}
                className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Name */}
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editFirst}
                      onChange={(e) => setEditFirst(e.target.value)}
                      placeholder="First"
                      className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={editLast}
                      onChange={(e) => setEditLast(e.target.value)}
                      placeholder="Last"
                      className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => saveEditName(member.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMemberId(null)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: activeTeam.color }}
                    />
                    <span className="text-sm font-semibold text-slate-900">
                      {member.firstName} {member.lastName}
                    </span>
                    {member.role && member.role !== 'Member' && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                        {member.role}
                      </span>
                    )}
                  </div>
                )}

                {/* Inline Controls: Year, Role, Move House, Edit, Delete */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={member.year}
                    onChange={(e) =>
                      updateRosterMember(activeTeam.id, member.id, {
                        year: e.target.value as ClassYear,
                      })
                    }
                    aria-label={`Class year for ${member.firstName} ${member.lastName}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none"
                  >
                    {CLASS_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>

                  <select
                    value={member.role ?? 'Member'}
                    onChange={(e) =>
                      updateRosterMember(activeTeam.id, member.id, {
                        role: e.target.value as RosterRole,
                      })
                    }
                    aria-label={`Role for ${member.firstName} ${member.lastName}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 focus:border-slate-900 focus:bg-white focus:outline-none"
                  >
                    {ROSTER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeTeam.id}
                    onChange={(e) => {
                      const nextHouse = teams.find((t) => t.id === e.target.value);
                      moveRosterMember(activeTeam.id, e.target.value, member.id);
                      if (nextHouse) {
                        onNotify(
                          `Moved ${member.firstName} ${member.lastName} to ${nextHouse.name} House.`
                        );
                      }
                    }}
                    aria-label={`House for ${member.firstName} ${member.lastName}`}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 focus:border-slate-900 focus:outline-none"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>

                  {isDeleting ? (
                    <div className="flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 ring-1 ring-rose-200">
                      <button
                        type="button"
                        onClick={() => {
                          deleteRosterMember(activeTeam.id, member.id);
                          setConfirmDeleteId(null);
                          onNotify(
                            `Removed ${member.firstName} ${member.lastName} from ${activeTeam.name} House.`
                          );
                        }}
                        className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditName(member)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-950"
                        aria-label={`Edit name for ${member.firstName} ${member.lastName}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMemberId(null);
                          setConfirmDeleteId(member.id);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                        aria-label={`Remove ${member.firstName} ${member.lastName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {filteredMembers.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">
              No members match this filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
