import { Check, Edit3, MapPin, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLeague } from '../../context/LeagueContext';
import type { Sport } from '../../types/league';
import { SportIcon } from '../SportIcon';

interface AdminSportsTabProps {
  onNotify: (message: string) => void;
}

const SPORT_ACCENTS = [
  '#EA580C',
  '#059669',
  '#2563EB',
  '#9333EA',
  '#0D9488',
  '#C81E32',
  '#D97706',
  '#4F46E5',
];

interface SportFormState {
  name: string;
  shortName: string;
  format: string;
  venue: string;
  scheduleCadence: string;
  allowsTies: boolean;
  pointsForWin: string;
  pointsForTie: string;
  forLabel: string;
  againstLabel: string;
  diffLabel: string;
  unitName: string;
  accentColor: string;
  description: string;
}

const EMPTY_SPORT_FORM: SportFormState = {
  name: '',
  shortName: '',
  format: '5v5 Co-Ed',
  venue: 'Main Rec Center',
  scheduleCadence: 'Wed · 7:00–9:00 PM',
  allowsTies: false,
  pointsForWin: '2',
  pointsForTie: '1',
  forLabel: 'PF',
  againstLabel: 'PA',
  diffLabel: 'DIFF',
  unitName: 'pts',
  accentColor: '#2563EB',
  description: '',
};

export function AdminSportsTab({ onNotify }: AdminSportsTabProps) {
  const { sports, games, addSport, updateSport, deleteSport } = useLeague();
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<SportFormState>(EMPTY_SPORT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<SportFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim()) return;
    const name = addForm.name.trim();
    addSport({
      name,
      shortName: addForm.shortName.trim() || name.slice(0, 10),
      format: addForm.format.trim() || 'Co-Ed',
      venue: addForm.venue.trim() || 'Campus Gym',
      scheduleCadence: addForm.scheduleCadence.trim() || 'Weekly',
      allowsTies: addForm.allowsTies,
      pointsForWin: Math.max(1, Number(addForm.pointsForWin) || 2),
      pointsForTie: addForm.allowsTies ? Math.max(0, Number(addForm.pointsForTie) || 1) : 0,
      pointsForLoss: 0,
      statLabels: {
        forLabel: addForm.forLabel.trim().toUpperCase() || 'PF',
        againstLabel: addForm.againstLabel.trim().toUpperCase() || 'PA',
        diffLabel: addForm.diffLabel.trim().toUpperCase() || 'DIFF',
        unitName: addForm.unitName.trim() || 'pts',
      },
      accentColor: addForm.accentColor,
      description:
        addForm.description.trim() ||
        `${name} intramural division open to all WCM league teams.`,
    });
    setAddForm(EMPTY_SPORT_FORM);
    setShowAdd(false);
    onNotify(`Added "${name}" to active sports.`);
  };

  const startEdit = (sport: Sport) => {
    setConfirmDeleteId(null);
    setEditingId(sport.id);
    setEditForm({
      name: sport.name,
      shortName: sport.shortName,
      format: sport.format,
      venue: sport.venue,
      scheduleCadence: sport.scheduleCadence,
      allowsTies: sport.allowsTies,
      pointsForWin: String(sport.pointsForWin),
      pointsForTie: String(sport.pointsForTie),
      forLabel: sport.statLabels.forLabel,
      againstLabel: sport.statLabels.againstLabel,
      diffLabel: sport.statLabels.diffLabel,
      unitName: sport.statLabels.unitName,
      accentColor: sport.accentColor,
      description: sport.description,
    });
  };

  const saveEdit = (sportId: string) => {
    if (!editForm || !editForm.name.trim()) return;
    updateSport(sportId, {
      name: editForm.name.trim(),
      shortName: editForm.shortName.trim() || editForm.name.trim(),
      format: editForm.format.trim(),
      venue: editForm.venue.trim(),
      scheduleCadence: editForm.scheduleCadence.trim(),
      allowsTies: editForm.allowsTies,
      pointsForWin: Math.max(1, Number(editForm.pointsForWin) || 2),
      pointsForTie: editForm.allowsTies ? Math.max(0, Number(editForm.pointsForTie) || 1) : 0,
      statLabels: {
        forLabel: editForm.forLabel.trim().toUpperCase() || 'PF',
        againstLabel: editForm.againstLabel.trim().toUpperCase() || 'PA',
        diffLabel: editForm.diffLabel.trim().toUpperCase() || 'DIFF',
        unitName: editForm.unitName.trim() || 'pts',
      },
      accentColor: editForm.accentColor,
      description: editForm.description.trim(),
    });
    setEditingId(null);
    setEditForm(null);
    onNotify('Sport updated.');
  };

  const handleDelete = (sport: Sport) => {
    deleteSport(sport.id);
    setConfirmDeleteId(null);
    onNotify(`Removed "${sport.name}" and its scheduled games.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
            Sports Directory Management
          </h2>
          <p className="text-sm text-slate-500">
            Add new sports mid-season, edit venues, formats, and stat labels, or remove a sport.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C81E32] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-rose-800"
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showAdd ? 'Close Form' : 'Add Sport'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h3 className="mb-4 font-display text-xl font-extrabold text-slate-900 uppercase">
            Add New Intramural Sport
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Sport Name *
              </label>
              <input
                type="text"
                required
                value={addForm.name}
                onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Ultimate Frisbee"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Short Column Label
              </label>
              <input
                type="text"
                value={addForm.shortName}
                onChange={(e) => setAddForm((p) => ({ ...p, shortName: e.target.value }))}
                placeholder="e.g., Ultimate"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Format
              </label>
              <input
                type="text"
                value={addForm.format}
                onChange={(e) => setAddForm((p) => ({ ...p, format: e.target.value }))}
                placeholder="e.g., 7v7 Turf"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Primary Venue
              </label>
              <input
                type="text"
                value={addForm.venue}
                onChange={(e) => setAddForm((p) => ({ ...p, venue: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Schedule Cadence
              </label>
              <input
                type="text"
                value={addForm.scheduleCadence}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, scheduleCadence: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Accent Color
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {SPORT_ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAddForm((p) => ({ ...p, accentColor: hex }))}
                    className={`h-7 w-7 rounded-lg ring-offset-2 ${
                      addForm.accentColor === hex ? 'ring-2 ring-slate-900' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select accent ${hex}`}
                  />
                ))}
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Rules / Description
              </label>
              <input
                type="text"
                value={addForm.description}
                onChange={(e) => setAddForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Brief format and rules overview..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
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
              <span>Add Sport</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {sports.map((sport) => {
          const sportGamesCount = games.filter((g) => g.sportId === sport.id).length;
          const isEditing = editingId === sport.id && editForm !== null;
          const isDeleting = confirmDeleteId === sport.id;

          return (
            <div
              key={sport.id}
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: sport.accentColor }}
              />
              <div className="p-4">
                {isEditing && editForm ? (
                  <div className="space-y-3">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Sport Name"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={editForm.shortName}
                        onChange={(e) =>
                          setEditForm({ ...editForm, shortName: e.target.value })
                        }
                        placeholder="Short Label"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={editForm.format}
                        onChange={(e) =>
                          setEditForm({ ...editForm, format: e.target.value })
                        }
                        placeholder="Format"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={editForm.venue}
                        onChange={(e) =>
                          setEditForm({ ...editForm, venue: e.target.value })
                        }
                        placeholder="Venue"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={editForm.scheduleCadence}
                        onChange={(e) =>
                          setEditForm({ ...editForm, scheduleCadence: e.target.value })
                        }
                        placeholder="Schedule Cadence"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium sm:col-span-2"
                      />
                      <textarea
                        rows={2}
                        value={editForm.description}
                        onChange={(e) =>
                          setEditForm({ ...editForm, description: e.target.value })
                        }
                        placeholder="Description"
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium sm:col-span-2"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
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
                        onClick={() => saveEdit(sport.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-[#C81E32]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: `${sport.accentColor}15`,
                          color: sport.accentColor,
                        }}
                      >
                        <SportIcon sportId={sport.id} className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="font-display text-xl leading-tight font-extrabold text-slate-950 uppercase">
                          {sport.name}
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          {sport.format} · {sport.scheduleCadence}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {sport.venue}
                          </span>
                          <span>{sportGamesCount} games</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {isDeleting ? (
                        <div className="flex flex-col items-end gap-1 rounded-lg bg-rose-50 p-2 ring-1 ring-rose-200">
                          <span className="text-[11px] font-bold text-rose-800">
                            Remove + {sportGamesCount} games?
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(sport)}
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
                            onClick={() => startEdit(sport)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                            aria-label={`Edit ${sport.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(sport.id)}
                            disabled={sports.length <= 1}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-40"
                            aria-label={`Delete ${sport.name}`}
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
