import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useLeague } from '../../context/LeagueContext';

export function AdminLoginGate() {
  const { config, hasPasscode, loginAdmin, enterAdminDirect, updateAdminPasscode } =
    useLeague();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(passcode);
    if (!ok) {
      setError('Incorrect browser PIN. Please try again.');
      return;
    }
    setError('');
  };

  const handleSetAndEnter = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 4) {
      setError('Enter at least 4 characters to set a local PIN, or click Open Admin Portal below.');
      return;
    }
    updateAdminPasscode(passcode);
    setError('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Standings</span>
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="relative overflow-hidden bg-slate-950 px-6 py-7 text-white">
          <div className="athletic-grid absolute inset-0" aria-hidden="true" />
          <div className="relative flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C81E32] text-white shadow-xs">
              {hasPasscode ? <Lock className="h-6 w-6" /> : <Unlock className="h-6 w-6" />}
            </span>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-rose-300 uppercase">
                {config.name}
              </div>
              <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight uppercase">
                Commissioner Portal
              </h1>
            </div>
          </div>
          <p className="relative mt-3 text-xs leading-relaxed text-slate-300">
            Manage games, enter scores, edit house rosters, customize per-sport{' '}
            {config.cupName} point values, and configure sports.
          </p>
        </div>

        {hasPasscode ? (
          <form onSubmit={handleUnlock} className="space-y-4 p-6">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-bold tracking-wider text-slate-600 uppercase"
              >
                Local Browser PIN
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your local browser PIN"
                  autoComplete="current-password"
                  autoFocus
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-11 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label={showPasscode ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPasscode ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C81E32]"
            >
              Unlock Admin Portal
            </button>
          </form>
        ) : (
          <div className="space-y-4 p-6">
            <button
              type="button"
              onClick={enterAdminDirect}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C81E32]"
            >
              Open Admin Portal
            </button>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-2.5 text-[11px] font-semibold text-slate-400 uppercase">
                  Optional Local Lock
                </span>
              </div>
            </div>

            <form onSubmit={handleSetAndEnter} className="space-y-3">
              <div>
                <label
                  htmlFor="new-local-pin"
                  className="block text-xs font-bold tracking-wider text-slate-600 uppercase"
                >
                  Set Browser PIN (Optional)
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new-local-pin"
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Choose a PIN (min 4 chars)"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-11 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPasscode ? 'Hide PIN' : 'Show PIN'}
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
              >
                Set Local PIN &amp; Enter
              </button>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Changes save locally in your browser. Export a JSON backup in Admin →
                Settings &amp; Data anytime.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
