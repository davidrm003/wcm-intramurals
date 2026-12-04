import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_ADMIN_PASSCODE, useLeague } from '../../context/LeagueContext';

export function AdminLoginGate() {
  const { config, isDefaultPasscode, loginAdmin } = useLeague();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(passcode);
    if (!ok) {
      setError('Incorrect admin passcode. Please try again.');
      return;
    }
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
              <Lock className="h-6 w-6" />
            </span>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-rose-300 uppercase">
                {config.name}
              </div>
              <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight uppercase">
                Commissioner Login
              </h1>
            </div>
          </div>
          <p className="relative mt-3 text-xs leading-relaxed text-slate-300">
            Sign in to add or remove games, enter match scores, customize per-sport{' '}
            {config.cupName} point values, and manage teams and sports.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-xs font-bold tracking-wider text-slate-600 uppercase"
            >
              Admin Passcode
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
                placeholder="Enter commissioner passcode"
                autoComplete="current-password"
                autoFocus
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-11 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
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
            Sign In to Admin Portal
          </button>

          {isDefaultPasscode && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-800">Default local passcode: </span>
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-slate-900 ring-1 ring-slate-200">
                    {DEFAULT_ADMIN_PASSCODE}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPasscode(DEFAULT_ADMIN_PASSCODE);
                    setError('');
                  }}
                  className="shrink-0 rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100"
                >
                  Use Default
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                You can change the passcode anytime under Admin → Settings &amp; Data.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
