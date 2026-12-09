import {
  Check,
  Edit3,
  Filter,
  Plus,
  Search,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useLeague } from '../../context/LeagueContext';
import { formatGameDate, formatGameTime } from '../../lib/format';
import {
  compareGamesChronological,
  compareGamesReverseChronological,
  getSportById,
  getTeamById,
} from '../../lib/standings';
import type { Game, GameStatus, SportId } from '../../types/league';
import { SportIcon } from '../SportIcon';
import { TeamBadge } from '../TeamBadge';

interface AdminGamesTabProps {
  onNotify: (message: string) => void;
}

interface GameFormState {
  sportId: SportId;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  time: string;
  location: string;
  round: number;
  status: GameStatus;
  homeScore: string;
  awayScore: string;
  note: string;
}

export function AdminGamesTab({ onNotify }: AdminGamesTabProps) {
  const { config, teams, sports, games, addGame, updateGame, deleteGame } = useLeague();

  const defaultSport = sports[0];
  const defaultHome = teams[0]?.id ?? '';
  const defaultAway = teams[1]?.id ?? '';

  const createEmptyForm = (): GameFormState => ({
    sportId: defaultSport?.id ?? '',
    homeTeamId: defaultHome,
    awayTeamId: defaultAway,
    date: config.asOfDate,
    time: '18:30',
    location: defaultSport?.venue ?? '',
    round: 4,
    status: 'upcoming',
    homeScore: '',
    awayScore: '',
    note: '',
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState<GameFormState>(createEmptyForm);
  const [formError, setFormError] = useState('');

  // Filters
  const [filterSport, setFilterSport] = useState<'all' | SportId>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | GameStatus>('all');
  const [filterTeam, setFilterTeam] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick score entry state
  const [scoringGameId, setScoringGameId] = useState<string | null>(null);
  const [quickHomeScore, setQuickHomeScore] = useState('');
  const [quickAwayScore, setQuickAwayScore] = useState('');
  const [quickNote, setQuickNote] = useState('');

  // Full inline edit state
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<GameFormState | null>(null);

  // Inline delete confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = games.filter((g) => {
      if (filterSport !== 'all' && g.sportId !== filterSport) return false;
      if (filterStatus !== 'all' && g.status !== filterStatus) return false;
      if (filterTeam !== 'all' && g.homeTeamId !== filterTeam && g.awayTeamId !== filterTeam) {
        return false;
      }
      if (q) {
        const home = getTeamById(g.homeTeamId, teams)?.name.toLowerCase() ?? '';
        const away = getTeamById(g.awayTeamId, teams)?.name.toLowerCase() ?? '';
        const sport = getSportById(g.sportId, sports)?.name.toLowerCase() ?? '';
        const loc = g.location.toLowerCase();
        const note = (g.note ?? '').toLowerCase();
        if (
          !home.includes(q) &&
          !away.includes(q) &&
          !sport.includes(q) &&
          !loc.includes(q) &&
          !note.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    if (filterStatus === 'upcoming') {
      return [...list].sort(compareGamesChronological);
    }
    return [...list].sort(compareGamesReverseChronological);
  }, [games, filterSport, filterStatus, filterTeam, searchQuery, teams, sports]);

  const handleAddSportChange = (nextSportId: SportId) => {
    const nextSport = getSportById(nextSportId, sports);
    setAddForm((prev) => ({
      ...prev,
      sportId: nextSportId,
      location: nextSport?.venue ?? prev.location,
    }));
  };

  const handleCreateGame = (e: FormEvent) => {
    e.preventDefault();
    if (!addForm.sportId) {
      setFormError('Please select a sport.');
      return;
    }
    if (!addForm.homeTeamId || !addForm.awayTeamId) {
      setFormError('Please select both Home and Away teams.');
      return;
    }
    if (addForm.homeTeamId === addForm.awayTeamId) {
      setFormError('Home and Away teams must be different.');
      return;
    }

    const isCompleted = addForm.status === 'completed';
    const homeScoreNum = isCompleted ? Number(addForm.homeScore) : undefined;
    const awayScoreNum = isCompleted ? Number(addForm.awayScore) : undefined;

    if (
      isCompleted &&
      (addForm.homeScore.trim() === '' ||
        addForm.awayScore.trim() === '' ||
        Number.isNaN(homeScoreNum) ||
        Number.isNaN(awayScoreNum) ||
        (homeScoreNum ?? 0) < 0 ||
        (awayScoreNum ?? 0) < 0)
    ) {
      setFormError('Enter valid non-negative scores for a completed game.');
      return;
    }

    addGame({
      sportId: addForm.sportId,
      homeTeamId: addForm.homeTeamId,
      awayTeamId: addForm.awayTeamId,
      date: addForm.date,
      time: addForm.time,
      location: addForm.location.trim() || 'Campus Rec Center',
      round: Number(addForm.round) || 1,
      status: addForm.status,
      homeScore: homeScoreNum,
      awayScore: awayScoreNum,
      note: addForm.note.trim() || undefined,
    });

    setFormError('');
    setShowAddForm(false);
    setAddForm(createEmptyForm());
    onNotify('Game added — standings and schedules updated.');
  };

  const startQuickScore = (game: Game) => {
    setEditingGameId(null);
    setConfirmDeleteId(null);
    setScoringGameId(game.id);
    setQuickHomeScore(game.homeScore !== undefined ? String(game.homeScore) : '');
    setQuickAwayScore(game.awayScore !== undefined ? String(game.awayScore) : '');
    setQuickNote(game.note ?? '');
  };

  const saveQuickScore = (game: Game) => {
    const h = Number(quickHomeScore);
    const a = Number(quickAwayScore);
    if (
      quickHomeScore.trim() === '' ||
      quickAwayScore.trim() === '' ||
      Number.isNaN(h) ||
      Number.isNaN(a) ||
      h < 0 ||
      a < 0
    ) {
      return;
    }
    updateGame(game.id, {
      status: 'completed',
      homeScore: h,
      awayScore: a,
      note: quickNote.trim() || undefined,
    });
    setScoringGameId(null);
    onNotify('Final score recorded — standings recalculated.');
  };

  const startEditGame = (game: Game) => {
    setScoringGameId(null);
    setConfirmDeleteId(null);
    setEditingGameId(game.id);
    setEditForm({
      sportId: game.sportId,
      homeTeamId: game.homeTeamId,
      awayTeamId: game.awayTeamId,
      date: game.date,
      time: game.time,
      location: game.location,
      round: game.round,
      status: game.status,
      homeScore: game.homeScore !== undefined ? String(game.homeScore) : '',
      awayScore: game.awayScore !== undefined ? String(game.awayScore) : '',
      note: game.note ?? '',
    });
  };

  const saveEditGame = (gameId: string) => {
    if (!editForm) return;
    if (editForm.homeTeamId === editForm.awayTeamId) return;

    const isCompleted = editForm.status === 'completed';
    const homeScoreNum =
      isCompleted && editForm.homeScore.trim() !== '' ? Number(editForm.homeScore) : undefined;
    const awayScoreNum =
      isCompleted && editForm.awayScore.trim() !== '' ? Number(editForm.awayScore) : undefined;

    if (
      isCompleted &&
      (homeScoreNum === undefined ||
        awayScoreNum === undefined ||
        Number.isNaN(homeScoreNum) ||
        Number.isNaN(awayScoreNum))
    ) {
      return;
    }

    updateGame(gameId, {
      sportId: editForm.sportId,
      homeTeamId: editForm.homeTeamId,
      awayTeamId: editForm.awayTeamId,
      date: editForm.date,
      time: editForm.time,
      location: editForm.location.trim() || 'Campus Rec Center',
      round: Number(editForm.round) || 1,
      status: editForm.status,
      homeScore: isCompleted ? homeScoreNum : undefined,
      awayScore: isCompleted ? awayScoreNum : undefined,
      note: editForm.note.trim() || undefined,
    });
    setEditingGameId(null);
    setEditForm(null);
    onNotify('Game details updated.');
  };

  const handleConfirmDelete = (gameId: string) => {
    deleteGame(gameId);
    setConfirmDeleteId(null);
    onNotify('Game removed from schedule and standings.');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
            Games &amp; Score Reporting
          </h2>
          <p className="text-sm text-slate-500">
            Add new matchups, record final scores, edit game details, or remove games.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            setFormError('');
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C81E32] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-rose-800"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showAddForm ? 'Close Form' : 'Add New Game'}</span>
        </button>
      </div>

      {/* Add New Game Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateGame}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-xl font-extrabold text-slate-900 uppercase">
              Schedule / Record New Game
            </h3>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
              {(['upcoming', 'completed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAddForm((p) => ({ ...p, status: st }))}
                  className={`rounded-md px-3 py-1 capitalize transition-colors ${
                    addForm.status === st
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Sport
              </label>
              <select
                value={addForm.sportId}
                onChange={(e) => handleAddSportChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {sports.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.format})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Home Team
              </label>
              <select
                value={addForm.homeTeamId}
                onChange={(e) => setAddForm((p) => ({ ...p, homeTeamId: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Away Team
              </label>
              <select
                value={addForm.awayTeamId}
                onChange={(e) => setAddForm((p) => ({ ...p, awayTeamId: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Date
              </label>
              <input
                type="date"
                value={addForm.date}
                onChange={(e) => setAddForm((p) => ({ ...p, date: e.target.value }))}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Start Time
              </label>
              <input
                type="time"
                value={addForm.time}
                onChange={(e) => setAddForm((p) => ({ ...p, time: e.target.value }))}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Location / Court
              </label>
              <input
                type="text"
                value={addForm.location}
                onChange={(e) => setAddForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="e.g., Main Gym · Court A"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            {addForm.status === 'completed' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase">
                    Home Score ({getTeamById(addForm.homeTeamId, teams)?.shortName ?? 'Home'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={addForm.homeScore}
                    onChange={(e) => setAddForm((p) => ({ ...p, homeScore: e.target.value }))}
                    placeholder="0"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase">
                    Away Score ({getTeamById(addForm.awayTeamId, teams)?.shortName ?? 'Away'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={addForm.awayScore}
                    onChange={(e) => setAddForm((p) => ({ ...p, awayScore: e.target.value }))}
                    placeholder="0"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className={addForm.status === 'completed' ? '' : 'sm:col-span-2 lg:col-span-3'}>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Note (Optional)
              </label>
              <input
                type="text"
                value={addForm.note}
                onChange={(e) => setAddForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="e.g., OT, Playoff Quarterfinal, Set scores: 25-20, 25-19"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <p className="mt-3 text-xs font-semibold text-rose-600" role="alert">
              {formError}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C81E32]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save Game</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
            {(
              [
                { id: 'all', label: `All (${games.length})` },
                {
                  id: 'upcoming',
                  label: `Upcoming (${games.filter((g) => g.status === 'upcoming').length})`,
                },
                {
                  id: 'completed',
                  label: `Completed (${games.filter((g) => g.status === 'completed').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  filterStatus === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span className="sr-only">Filter by sport</span>
            <select
              value={filterSport}
              onChange={(e) => setFilterSport(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none"
            >
              <option value="all">All Sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
            <span className="sr-only">Filter by team</span>
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none"
            >
              <option value="all">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="relative lg:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team, venue, note..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Games Table / List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-xs font-bold text-slate-500 uppercase">
          <span>Showing {filteredGames.length} games</span>
          <span>Click &ldquo;Enter Score&rdquo; on any upcoming match to finalize</span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredGames.map((game) => {
            const sport = getSportById(game.sportId, sports);
            const home = getTeamById(game.homeTeamId, teams);
            const away = getTeamById(game.awayTeamId, teams);
            if (!sport || !home || !away) return null;

            const isScoring = scoringGameId === game.id;
            const isEditing = editingGameId === game.id && editForm !== null;
            const isDeleting = confirmDeleteId === game.id;

            return (
              <div key={game.id} className="p-4 transition-colors hover:bg-slate-50/50">
                {isEditing && editForm ? (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Sport
                        </label>
                        <select
                          value={editForm.sportId}
                          onChange={(e) =>
                            setEditForm({ ...editForm, sportId: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {sports.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Home Team
                        </label>
                        <select
                          value={editForm.homeTeamId}
                          onChange={(e) =>
                            setEditForm({ ...editForm, homeTeamId: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Away Team
                        </label>
                        <select
                          value={editForm.awayTeamId}
                          onChange={(e) =>
                            setEditForm({ ...editForm, awayTeamId: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Status
                        </label>
                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value as GameStatus,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Date
                        </label>
                        <input
                          type="date"
                          value={editForm.date}
                          onChange={(e) =>
                            setEditForm({ ...editForm, date: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Time
                        </label>
                        <input
                          type="time"
                          value={editForm.time}
                          onChange={(e) =>
                            setEditForm({ ...editForm, time: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Location
                        </label>
                        <input
                          type="text"
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({ ...editForm, location: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">
                          Note
                        </label>
                        <input
                          type="text"
                          value={editForm.note}
                          onChange={(e) =>
                            setEditForm({ ...editForm, note: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                    </div>

                    {editForm.status === 'completed' && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                          <span>Home Score:</span>
                          <input
                            type="number"
                            min={0}
                            value={editForm.homeScore}
                            onChange={(e) =>
                              setEditForm({ ...editForm, homeScore: e.target.value })
                            }
                            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-center font-bold tabular-nums"
                          />
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                          <span>Away Score:</span>
                          <input
                            type="number"
                            min={0}
                            value={editForm.awayScore}
                            onChange={(e) =>
                              setEditForm({ ...editForm, awayScore: e.target.value })
                            }
                            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-center font-bold tabular-nums"
                          />
                        </label>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGameId(null);
                          setEditForm(null);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditGame(game.id)}
                        disabled={editForm.homeTeamId === editForm.awayTeamId}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#C81E32] disabled:opacity-40"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    {/* Game Info */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: `${sport.accentColor}14`,
                          color: sport.accentColor,
                        }}
                      >
                        <SportIcon sportId={sport.id} className="h-3.5 w-3.5" />
                        <span>{sport.shortName}</span>
                      </span>

                      <div className="flex items-center gap-2 text-sm">
                        <TeamBadge team={home} size="xs" />
                        <span className="font-bold text-slate-900">{home.shortName}</span>
                        {game.status === 'completed' ? (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-display text-base font-extrabold text-slate-950 tabular-nums">
                            {game.homeScore} – {game.awayScore}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-slate-400 uppercase">vs</span>
                        )}
                        <span className="font-bold text-slate-900">{away.shortName}</span>
                        <TeamBadge team={away} size="xs" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>
                          {formatGameDate(game.date, config.asOfDate)} · {formatGameTime(game.time)}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>{game.location}</span>
                        {game.note && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                            {game.note}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row Actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isDeleting ? (
                        <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 ring-1 ring-rose-200">
                          <span className="text-xs font-bold text-rose-800">Delete?</span>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(game.id)}
                            className="rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startQuickScore(game)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                              game.status === 'upcoming'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <Trophy className="h-3.5 w-3.5" />
                            <span>
                              {game.status === 'upcoming' ? 'Enter Score' : 'Update Score'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditGame(game)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                            title="Edit full game details"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScoringGameId(null);
                              setEditingGameId(null);
                              setConfirmDeleteId(game.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                            title="Delete game"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only">Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Score Entry Drawer */}
                {isScoring && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                    <span className="text-xs font-bold text-emerald-900">Final Score:</span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <span>{home.shortName}</span>
                      <input
                        type="number"
                        min={0}
                        value={quickHomeScore}
                        onChange={(e) => setQuickHomeScore(e.target.value)}
                        placeholder="0"
                        className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center font-bold text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none"
                      />
                    </label>
                    <span className="font-bold text-slate-400">–</span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input
                        type="number"
                        min={0}
                        value={quickAwayScore}
                        onChange={(e) => setQuickAwayScore(e.target.value)}
                        placeholder="0"
                        className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center font-bold text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none"
                      />
                      <span>{away.shortName}</span>
                    </label>
                    <input
                      type="text"
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      placeholder="Optional note (OT, sets...)"
                      className="min-w-[160px] flex-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => saveQuickScore(game)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save Final</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScoringGameId(null)}
                        className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredGames.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">
              No games match your filters. Click &ldquo;Add New Game&rdquo; to schedule one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
