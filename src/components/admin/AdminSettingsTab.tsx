import {
  Check,
  Download,
  KeyRound,
  RotateCcw,
  Settings,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useLeague } from '../../context/LeagueContext';
import type { LeagueState } from '../../types/league';

interface AdminSettingsTabProps {
  onNotify: (message: string) => void;
}

export function AdminSettingsTab({ onNotify }: AdminSettingsTabProps) {
  const {
    config,
    hasPasscode,
    updateConfig,
    updateAdminPasscode,
    clearAdminPasscode,
    exportLeagueState,
    importLeagueState,
    resetToDefaults,
  } = useLeague();

  const [name, setName] = useState(config.name);
  const [season, setSeason] = useState(config.season);
  const [cupName, setCupName] = useState(config.cupName);
  const [schoolDescription, setSchoolDescription] = useState(config.schoolDescription);
  const [cupDescription, setCupDescription] = useState(config.cupDescription);
  const [asOfDate, setAsOfDate] = useState(config.asOfDate);

  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const [importError, setImportError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    updateConfig({
      name: name.trim() || config.name,
      season: season.trim() || config.season,
      cupName: cupName.trim() || config.cupName,
      schoolDescription: schoolDescription.trim() || config.schoolDescription,
      cupDescription: cupDescription.trim() || config.cupDescription,
      asOfDate: asOfDate || config.asOfDate,
    });
    onNotify('League settings saved.');
  };

  const handleUpdatePasscode = (e: FormEvent) => {
    e.preventDefault();
    if (newPasscode.trim().length < 4) {
      setPasscodeError('Passcode must be at least 4 characters.');
      return;
    }
    if (newPasscode !== confirmPasscode) {
      setPasscodeError('Passcodes do not match.');
      return;
    }
    updateAdminPasscode(newPasscode);
    setNewPasscode('');
    setConfirmPasscode('');
    setPasscodeError('');
    onNotify('Admin passcode updated for this browser.');
  };

  const handleDownloadJson = () => {
    const json = exportLeagueState();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wcm-intramurals-${config.asOfDate || 'backup'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded full league JSON backup.');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as LeagueState;
      const result = importLeagueState(parsed);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setImportError('');
      setName(parsed.config.name);
      setSeason(parsed.config.season);
      setCupName(parsed.config.cupName);
      setSchoolDescription(parsed.config.schoolDescription);
      setCupDescription(parsed.config.cupDescription);
      setAsOfDate(parsed.config.asOfDate);
      onNotify('League data imported successfully.');
    } catch {
      setImportError('Could not parse JSON file. Please select a valid backup.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    resetToDefaults();
    setConfirmReset(false);
    onNotify('Restored default Fall 2026 sample league dataset.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 uppercase">
          League Settings &amp; Data
        </h2>
        <p className="text-sm text-slate-500">
          Update league branding, change the admin passcode, or export/import league data.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* League Identity Form */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="h-4 w-4 text-[#C81E32]" />
            <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
              League Identity &amp; Season
            </h3>
          </div>

          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  League Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  Season
                </label>
                <input
                  type="text"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  Overall Trophy / Cup Name
                </label>
                <input
                  type="text"
                  value={cupName}
                  onChange={(e) => setCupName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  Current &ldquo;Today&rdquo; Date
                </label>
                <input
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                School Description
              </label>
              <input
                type="text"
                value={schoolDescription}
                onChange={(e) => setSchoolDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Cup Scoring Explanation
              </label>
              <textarea
                rows={3}
                value={cupDescription}
                onChange={(e) => setCupDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C81E32]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save League Settings</span>
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-6">
          {/* Admin Passcode */}
          <form
            onSubmit={handleUpdatePasscode}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <KeyRound className="h-4 w-4 text-[#C81E32]" />
              <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
                Admin Passcode
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  New Passcode
                </label>
                <input
                  type="password"
                  value={newPasscode}
                  onChange={(e) => {
                    setNewPasscode(e.target.value);
                    setPasscodeError('');
                  }}
                  placeholder="Min 4 characters"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">
                  Confirm Passcode
                </label>
                <input
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => {
                    setConfirmPasscode(e.target.value);
                    setPasscodeError('');
                  }}
                  placeholder="Repeat passcode"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
            {passcodeError && (
              <p className="mt-2 text-xs font-semibold text-rose-600">{passcodeError}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                Stored locally in browser storage
              </span>
              <div className="flex items-center gap-2">
                {hasPasscode && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAdminPasscode();
                      onNotify('Removed local browser PIN.');
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    Remove PIN
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C81E32]"
                >
                  {hasPasscode ? 'Update PIN' : 'Set Local PIN'}
                </button>
              </div>
            </div>
          </form>

          {/* Data Backup / Import / Reset */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h3 className="font-display text-xl font-extrabold text-slate-950 uppercase">
              Backup, Import &amp; Reset
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Changes save automatically in your browser&apos;s local storage. Export a JSON
              backup to share data across devices or commit to the repository.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importError && (
              <p className="mt-2 text-xs font-semibold text-rose-600">{importError}</p>
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
              {confirmReset ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200">
                  <span className="text-xs font-bold text-rose-800">
                    Reset all edits back to default sample data?
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset League to Default Sample Data</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
