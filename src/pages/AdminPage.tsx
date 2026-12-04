import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  LogOut,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminGamesTab } from '../components/admin/AdminGamesTab';
import { AdminLoginGate } from '../components/admin/AdminLoginGate';
import { AdminRostersTab } from '../components/admin/AdminRostersTab';
import { AdminScoringTab } from '../components/admin/AdminScoringTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminSportsTab } from '../components/admin/AdminSportsTab';
import { AdminTeamsTab } from '../components/admin/AdminTeamsTab';
import { useLeague } from '../context/LeagueContext';

type AdminTab = 'games' | 'scoring' | 'rosters' | 'teams' | 'sports' | 'settings';

const TABS: { id: AdminTab; label: string; icon: typeof CalendarPlus }[] = [
  { id: 'games', label: 'Games & Scores', icon: CalendarPlus },
  { id: 'scoring', label: 'Cup Points & Scoring', icon: Sliders },
  { id: 'rosters', label: 'Rosters', icon: ClipboardList },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'sports', label: 'Sports', icon: Shield },
  { id: 'settings', label: 'Settings & Data', icon: Settings },
];

export function AdminPage() {
  const { config, teams, sports, games, isAdmin, logoutAdmin } = useLeague();
  const [activeTab, setActiveTab] = useState<AdminTab>('games');
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!isAdmin) {
    return <AdminLoginGate />;
  }

  const upcomingCount = games.filter((g) => g.status === 'upcoming').length;
  const completedCount = games.length - upcomingCount;
  const totalMembers = teams.reduce((sum, t) => sum + t.roster.length, 0);

  return (
    <div>
      {/* Admin Header Strip */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="athletic-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Commissioner Session Active</span>
              </div>
              <h1 className="mt-2 font-display text-3xl leading-none font-extrabold tracking-tight uppercase sm:text-4xl">
                {config.name} Admin Portal
              </h1>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                {games.length} total games ({completedCount} completed · {upcomingCount} upcoming) ·{' '}
                {teams.length} teams · {totalMembers} members · {sports.length} sports
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View Public Standings</span>
              </Link>
              <button
                type="button"
                onClick={logoutAdmin}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/20 px-3.5 py-2 text-xs font-bold text-rose-100 transition-colors hover:bg-rose-500/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Tab Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-xs"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        {activeTab === 'games' && <AdminGamesTab onNotify={notify} />}
        {activeTab === 'scoring' && <AdminScoringTab onNotify={notify} />}
        {activeTab === 'rosters' && <AdminRostersTab onNotify={notify} />}
        {activeTab === 'teams' && <AdminTeamsTab onNotify={notify} />}
        {activeTab === 'sports' && <AdminSportsTab onNotify={notify} />}
        {activeTab === 'settings' && <AdminSettingsTab onNotify={notify} />}
      </div>
    </div>
  );
}
