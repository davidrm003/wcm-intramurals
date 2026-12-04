import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLeague } from '../context/LeagueContext';

export function Footer() {
  const { config, sports, teams } = useLeague();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#C81E32] font-display text-sm font-extrabold text-white">
                WCM
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 uppercase">
                {config.name}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
              {config.schoolDescription}. Standings, schedules, and {config.cupName}{' '}
              points are computed live from official match results.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Active Sports
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {sports.map((sport) => (
                <Link
                  key={sport.id}
                  to={`/sports/${sport.id}`}
                  className="font-medium text-slate-600 transition-colors hover:text-[#C81E32]"
                >
                  {sport.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              League Teams
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {teams.map((team) => (
                <Link
                  key={team.id}
                  to={`/teams/${team.id}`}
                  className="flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-950"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: team.color }}
                  />
                  <span className="truncate">{team.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <span>
            {config.name} · {config.season} Season
          </span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-500 transition-colors hover:text-[#C81E32]"
          >
            <Lock className="h-3 w-3" />
            <span>Commissioner Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
