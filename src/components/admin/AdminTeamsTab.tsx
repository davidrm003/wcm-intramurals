import { Check, Edit3, Plus, Trash2, Users, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLeague } from '../../context/LeagueContext';
import type { Team } from '../../types/league';
import { TeamBadge } from '../TeamBadge';

interface AdminTeamsTabProps {
  onNotify: (message: string) => void;
}

const COLOR_SWATCHES = [
  '#C81E32',
  '#1D4ED8',
  '#0D9488',
  '#D97706',
  '#7C3AED',
  '#059669',
  '#EA580C',
  '#4F46E5',
  '#DB2777',
  '#0284C7',
];

interface TeamFormState {
  name: string;
  shortName: string;
  abbreviation: string;
  color: string;
  captain: string;
  memberCount: string;
  affiliation: string;
  motto: string;
}

const EMPTY_TEAM_FORM: TeamFormState = {
  name: '',
  shortName: '',
  abbreviation: '',
  color: '#1D4ED8',
  captain: '',
  memberCount: '40',
  affiliation: '',
  motto: '',
};

export function AdminTeamsTab({ onNotify }: AdminTeamsTabProps) {
  const { teams, games, addTeam, updateTeam, deleteTeam } = useLeague();
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<TeamFormState>(EMPTY_TEAM_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TeamFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim()) return;
    const name = addForm.name.trim();
    const shortName = addForm.shortName.trim() || name.split(' ')[0];
    const abbreviation =
      (addForm.abbreviation.trim() || name.replace(/[^a-zA-Z]/g, '').slice(0, 3))
        .toUpperCase()
        .slice(0, 4) || 'TM';

    addTeam({
      name,
      shortName,
      abbreviation,
      color: addForm.color,
      lightBg: '#F8FAFC',
      captain: addForm.captain.trim() || 'TBD',
      memberCount: Math.max(1, Number(addForm.memberCount) || 35),
      affiliation: addForm.affiliation.trim() || 'Campus Cohort',
      motto: addForm.motto.trim() || 'Compete every game.',
    });

    setAddForm(EMPTY_TEAM_FORM);
    setShowAdd(false);
    onNotify(`Added team "${name}".`);
  };

  const startEdit = (team: Team) => {
    setConfirmDeleteId(null);
    setEditingId(team.id);
    setEditForm({
      name: team.name,
      shortName: team.shortName,
      abbreviation: team.abbreviation,
      color: team.color,
      captain: team.captain,
      memberCount: String(team.memberCount),
      affiliation: team.affiliation,
      motto: team.motto,
    });
  };

  const saveEdit = (teamId: string) => {
    if (!editForm || !editForm.name.trim()) return;
    updateTeam(teamId, {
      name: editForm.name.trim(),
      shortName: editForm.shortName.trim() || editForm.name.trim(),
      abbreviation: editForm.abbreviation.trim().toUpperCase().slice(0, 4) || 'TM',
      color: editForm.color,
      captain: editForm.captain.trim() || 'TBD',
      memberCount: Math.max(1, Number(editForm.memberCount) || 35),
      affiliation: editForm.affiliation.trim(),
      motto: editForm.motto.trim(),
    });
    setEditingId(null);
    setEditForm(null);
    onNotify('Team updated.');
  };

  const handleDelete = (team: Team) => {
    deleteTeam(team.id);
    setConfirmDeleteId(null);
    onNotify(`Removed team "${team.name}" and its scheduled games.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
            Teams Management
          </h2>
          <p className="text-sm text-slate-500">
            Add new intramural teams, update captains, colors, and roster sizes, or remove teams.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C81E32] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-rose-800"
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showAdd ? 'Close Form' : 'Add Team'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h3 className="mb-4 font-display text-xl font-extrabold text-slate-900 uppercase">
            Create New Team
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Team Name *
              </label>
              <input
                type="text"
                required
                value={addForm.name}
                onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Payson Panthers"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Short Name
              </label>
              <input
                type="text"
                value={addForm.shortName}
                onChange={(e) => setAddForm((p) => ({ ...p, shortName: e.target.value }))}
                placeholder="e.g., Payson"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Abbreviation (2–4 chars)
              </label>
              <input
                type="text"
                maxLength={4}
                value={addForm.abbreviation}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, abbreviation: e.target.value.toUpperCase() }))
                }
                placeholder="e.g., PAY"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold uppercase focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Captain
              </label>
              <input
                type="text"
                value={addForm.captain}
                onChange={(e) => setAddForm((p) => ({ ...p, captain: e.target.value }))}
                placeholder="e.g., Alex Rivera"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Roster Count
              </label>
              <input
                type="number"
                min={1}
                value={addForm.memberCount}
                onChange={(e) => setAddForm((p) => ({ ...p, memberCount: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium tabular-nums focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Affiliation / Cohort
              </label>
              <input
                type="text"
                value={addForm.affiliation}
                onChange={(e) => setAddForm((p) => ({ ...p, affiliation: e.target.value }))}
                placeholder="e.g., Payson House & MD-PhD"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Team Motto
              </label>
              <input
                type="text"
                value={addForm.motto}
                onChange={(e) => setAddForm((p) => ({ ...p, motto: e.target.value }))}
                placeholder="e.g., Play fast, stay sharp."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Team Color
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAddForm((p) => ({ ...p, color: hex }))}
                    className={`h-7 w-7 rounded-lg ring-offset-2 transition-transform ${
                      addForm.color === hex ? 'scale-110 ring-2 ring-slate-900' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-[#C81E32]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Team</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {teams.map((team) => {
          const teamGamesCount = games.filter(
            (g) => g.homeTeamId === team.id || g.awayTeamId === team.id
          ).length;
          const isEditing = editingId === team.id && editForm !== null;
          const isDeleting = confirmDeleteId === team.id;

          return (
            <div
              key={team.id}
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: team.color }} />
              <div className="p-4">
                {isEditing && editForm ? (
                  <div className="space-y-3">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Team Name"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editForm.shortName}
                          onChange={(e) =>
                            setEditForm({ ...editForm, shortName: e.target.value })
                          }
                          placeholder="Short Name"
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          maxLength={4}
                          value={editForm.abbreviation}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              abbreviation: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder="ABR"
                          className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-center text-xs font-bold uppercase"
                        />
                      </div>
                      <input
                        type="text"
                        value={editForm.captain}
                        onChange={(e) =>
                          setEditForm({ ...editForm, captain: e.target.value })
                        }
                        placeholder="Captain"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="number"
                        min={1}
                        value={editForm.memberCount}
                        onChange={(e) =>
                          setEditForm({ ...editForm, memberCount: e.target.value })
                        }
                        placeholder="Members"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium tabular-nums"
                      />
                      <input
                        type="text"
                        value={editForm.affiliation}
                        onChange={(e) =>
                          setEditForm({ ...editForm, affiliation: e.target.value })
                        }
                        placeholder="Affiliation"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium sm:col-span-2"
                      />
                      <input
                        type="text"
                        value={editForm.motto}
                        onChange={(e) =>
                          setEditForm({ ...editForm, motto: e.target.value })
                        }
                        placeholder="Motto"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium sm:col-span-2"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {COLOR_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setEditForm({ ...editForm, color: hex })}
                            className={`h-5 w-5 rounded ${
                              editForm.color === hex
                                ? 'ring-2 ring-slate-900 ring-offset-1'
                                : ''
                            }`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Select color ${hex}`}
                          />
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditForm(null);
                          }}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(team.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-[#C81E32]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <TeamBadge team={team} size="md" />
                      <div>
                        <div className="font-display text-xl leading-tight font-extrabold text-slate-950 uppercase">
                          {team.name}
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          {team.affiliation}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span>Captain: {team.captain}</span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {team.memberCount}
                          </span>
                          <span>{teamGamesCount} games</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {isDeleting ? (
                        <div className="flex flex-col items-end gap-1 rounded-lg bg-rose-50 p-2 ring-1 ring-rose-200">
                          <span className="text-[11px] font-bold text-rose-800">
                            Remove + {teamGamesCount} games?
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(team)}
                              className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(team)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                            aria-label={`Edit ${team.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(team.id)}
                            disabled={teams.length <= 2}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-40"
                            aria-label={`Delete ${team.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
