import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { GAMES, LEAGUE_CONFIG, SPORTS, TEAMS } from '../data/leagueData';
import { toggleAttendanceMember } from '../lib/attendance';
import type { AttendanceMap } from '../lib/attendance';
import type {
  Game,
  LeagueConfig,
  LeagueState,
  RosterMember,
  Sport,
  SportId,
  Team,
} from '../types/league';

const STORAGE_KEY = 'wcm-intramurals:league-state:v5';
const ATTENDANCE_STORAGE_KEY = 'wcm-intramurals:attendance:v1';
const PASSCODE_STORAGE_KEY = 'wcm-intramurals:admin-passcode:v2';
const SESSION_AUTH_KEY = 'wcm-intramurals:admin-auth:v2';

function sortRoster(roster: RosterMember[]): RosterMember[] {
  return [...roster].sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
  );
}

function getDefaultLeagueState(): LeagueState {
  return {
    config: {
      ...LEAGUE_CONFIG,
      cupPointsByRank: [...LEAGUE_CONFIG.cupPointsByRank],
    },
    teams: TEAMS.map((t) => ({
      ...t,
      roster: t.roster.map((m) => ({ ...m })),
    })),
    sports: SPORTS.map((s) => ({
      ...s,
      statLabels: { ...s.statLabels },
      cupPointsByRank: s.cupPointsByRank ? [...s.cupPointsByRank] : undefined,
    })),
    games: GAMES.map((g) => ({ ...g })),
  };
}

function loadInitialState(): LeagueState {
  if (typeof window === 'undefined') return getDefaultLeagueState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultLeagueState();
    const parsed = JSON.parse(raw) as Partial<LeagueState>;
    if (
      !parsed ||
      !parsed.config ||
      !Array.isArray(parsed.teams) ||
      !Array.isArray(parsed.sports) ||
      !Array.isArray(parsed.games)
    ) {
      return getDefaultLeagueState();
    }
    return {
      ...parsed,
      teams: parsed.teams.map((t) => ({
        ...t,
        roster: Array.isArray(t.roster) ? t.roster : [],
      })),
    } as LeagueState;
  } catch {
    return getDefaultLeagueState();
  }
}

function loadPasscode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PASSCODE_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

function loadAttendance(): AttendanceMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: AttendanceMap = {};
    for (const [gameId, ids] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(ids)) {
        const validIds = ids.filter((id): id is string => typeof id === 'string');
        if (validIds.length > 0) clean[gameId] = validIds;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function loadAuthSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeMemberId(teamId: string): string {
  return `${slugify(teamId)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface LeagueContextValue {
  config: LeagueConfig;
  teams: Team[];
  sports: Sport[];
  games: Game[];
  attendance: AttendanceMap;
  activeAttendanceGameId: string | null;
  toggleGameAttendance: (gameId: string, memberId: string) => void;
  openGameAttendance: (gameId: string) => void;
  closeGameAttendance: () => void;
  isAdmin: boolean;
  hasPasscode: boolean;
  loginAdmin: (passcode: string) => boolean;
  enterAdminDirect: () => void;
  logoutAdmin: () => void;
  updateAdminPasscode: (newPasscode: string) => void;
  clearAdminPasscode: () => void;
  addGame: (game: Omit<Game, 'id'>) => Game;
  updateGame: (gameId: string, patch: Partial<Omit<Game, 'id'>>) => void;
  deleteGame: (gameId: string) => void;
  updateConfig: (patch: Partial<LeagueConfig>) => void;
  updateDefaultCupPoints: (points: number[]) => void;
  applyDefaultCupPointsToAllSports: () => void;
  updateSportCupPoints: (sportId: SportId, points: number[] | undefined) => void;
  updateSport: (sportId: SportId, patch: Partial<Omit<Sport, 'id'>>) => void;
  addSport: (sport: Omit<Sport, 'id'> & { id?: string }) => Sport;
  deleteSport: (sportId: SportId) => void;
  addTeam: (team: Omit<Team, 'id' | 'roster'> & { id?: string; roster?: RosterMember[] }) => Team;
  updateTeam: (teamId: string, patch: Partial<Omit<Team, 'id'>>) => void;
  deleteTeam: (teamId: string) => void;
  addRosterMember: (teamId: string, member: Omit<RosterMember, 'id'>) => RosterMember;
  bulkAddRosterMembers: (teamId: string, members: Omit<RosterMember, 'id'>[]) => number;
  updateRosterMember: (
    teamId: string,
    memberId: string,
    patch: Partial<Omit<RosterMember, 'id'>>
  ) => void;
  moveRosterMember: (fromTeamId: string, toTeamId: string, memberId: string) => void;
  deleteRosterMember: (teamId: string, memberId: string) => void;
  clearTeamRoster: (teamId: string) => void;
  importLeagueState: (data: LeagueState) => { ok: true } | { ok: false; error: string };
  exportLeagueState: () => string;
  resetToDefaults: () => void;
}

const LeagueContext = createContext<LeagueContextValue | null>(null);

export function LeagueProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LeagueState>(loadInitialState);
  const [attendance, setAttendance] = useState<AttendanceMap>(loadAttendance);
  const [activeAttendanceGameId, setActiveAttendanceGameId] = useState<string | null>(null);
  const [passcode, setPasscode] = useState<string | null>(loadPasscode);
  const [isAdmin, setIsAdmin] = useState<boolean>(loadAuthSession);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(attendance));
    } catch {
      // Ignore storage quota errors
    }
  }, [attendance]);

  const toggleGameAttendance = useCallback((gameId: string, memberId: string) => {
    setAttendance((prev) => toggleAttendanceMember(prev, gameId, memberId));
  }, []);

  const openGameAttendance = useCallback((gameId: string) => {
    setActiveAttendanceGameId(gameId);
  }, []);

  const closeGameAttendance = useCallback(() => {
    setActiveAttendanceGameId(null);
  }, []);

  const enterAdminDirect = useCallback(() => {
    if (passcode !== null) return;
    setIsAdmin(true);
    try {
      window.sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, [passcode]);

  const loginAdmin = useCallback(
    (attempt: string) => {
      if (passcode === null || attempt.trim() === passcode) {
        setIsAdmin(true);
        try {
          window.sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
        } catch {
          // Ignore storage errors
        }
        return true;
      }
      return false;
    },
    [passcode]
  );

  const logoutAdmin = useCallback(() => {
    setIsAdmin(false);
    try {
      window.sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateAdminPasscode = useCallback((newPasscode: string) => {
    const trimmed = newPasscode.trim();
    if (!trimmed) return;
    setPasscode(trimmed);
    setIsAdmin(true);
    try {
      window.localStorage.setItem(PASSCODE_STORAGE_KEY, trimmed);
      window.sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearAdminPasscode = useCallback(() => {
    setPasscode(null);
    try {
      window.localStorage.removeItem(PASSCODE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addGame = useCallback((gameInput: Omit<Game, 'id'>): Game => {
    const newGame: Game = {
      ...gameInput,
      id: `${slugify(gameInput.sportId).slice(0, 4) || 'gm'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setState((prev) => ({
      ...prev,
      games: [...prev.games, newGame],
    }));
    return newGame;
  }, []);

  const updateGame = useCallback((gameId: string, patch: Partial<Omit<Game, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      games: prev.games.map((g) => (g.id === gameId ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGame = useCallback((gameId: string) => {
    setState((prev) => ({
      ...prev,
      games: prev.games.filter((g) => g.id !== gameId),
    }));
    setAttendance((prev) => {
      if (!(gameId in prev)) return prev;
      const next = { ...prev };
      delete next[gameId];
      return next;
    });
  }, []);

  const updateConfig = useCallback((patch: Partial<LeagueConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  }, []);

  const updateDefaultCupPoints = useCallback((points: number[]) => {
    setState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        cupPointsByRank: points.map((p) => (Number.isFinite(p) && p >= 0 ? p : 0)),
      },
    }));
  }, []);

  const applyDefaultCupPointsToAllSports = useCallback(() => {
    setState((prev) => ({
      ...prev,
      sports: prev.sports.map((s) => ({
        ...s,
        cupPointsByRank: undefined,
      })),
    }));
  }, []);

  const updateSportCupPoints = useCallback(
    (sportId: SportId, points: number[] | undefined) => {
      setState((prev) => ({
        ...prev,
        sports: prev.sports.map((s) =>
          s.id === sportId
            ? {
                ...s,
                cupPointsByRank: points
                  ? points.map((p) => (Number.isFinite(p) && p >= 0 ? p : 0))
                  : undefined,
              }
            : s
        ),
      }));
    },
    []
  );

  const updateSport = useCallback((sportId: SportId, patch: Partial<Omit<Sport, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      sports: prev.sports.map((s) => (s.id === sportId ? { ...s, ...patch } : s)),
    }));
  }, []);

  const addSport = useCallback((sportInput: Omit<Sport, 'id'> & { id?: string }): Sport => {
    const baseId = slugify(sportInput.id || sportInput.name) || `sport-${Date.now().toString(36)}`;
    let created: Sport = {
      ...sportInput,
      id: baseId,
    };

    setState((prev) => {
      let id = baseId;
      let suffix = 2;
      while (prev.sports.some((s) => s.id === id)) {
        id = `${baseId}-${suffix++}`;
      }
      created = { ...sportInput, id };
      return {
        ...prev,
        sports: [...prev.sports, created],
      };
    });
    return created;
  }, []);

  const deleteSport = useCallback((sportId: SportId) => {
    setState((prev) => ({
      ...prev,
      sports: prev.sports.filter((s) => s.id !== sportId),
      games: prev.games.filter((g) => g.sportId !== sportId),
    }));
  }, []);

  const addTeam = useCallback(
    (teamInput: Omit<Team, 'id' | 'roster'> & { id?: string; roster?: RosterMember[] }): Team => {
      const baseId = slugify(teamInput.id || teamInput.name) || `team-${Date.now().toString(36)}`;
      const initialRoster = teamInput.roster ?? [];
      let created: Team = {
        ...teamInput,
        id: baseId,
        roster: initialRoster,
      };

      setState((prev) => {
        let id = baseId;
        let suffix = 2;
        while (prev.teams.some((t) => t.id === id)) {
          id = `${baseId}-${suffix++}`;
        }
        created = { ...teamInput, id, roster: initialRoster };
        const nextTeamCount = prev.teams.length + 1;
        const nextDefaultCupPts = [...prev.config.cupPointsByRank];
        while (nextDefaultCupPts.length < nextTeamCount) {
          const last = nextDefaultCupPts[nextDefaultCupPts.length - 1] ?? 10;
          nextDefaultCupPts.push(Math.max(0, last - 5));
        }
        return {
          ...prev,
          config: {
            ...prev.config,
            cupPointsByRank: nextDefaultCupPts,
          },
          teams: [...prev.teams, created],
        };
      });
      return created;
    },
    []
  );

  const updateTeam = useCallback((teamId: string, patch: Partial<Omit<Team, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTeam = useCallback((teamId: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.filter((t) => t.id !== teamId),
      games: prev.games.filter((g) => g.homeTeamId !== teamId && g.awayTeamId !== teamId),
    }));
  }, []);

  const addRosterMember = useCallback(
    (teamId: string, memberInput: Omit<RosterMember, 'id'>): RosterMember => {
      const created: RosterMember = {
        ...memberInput,
        id: makeMemberId(teamId),
      };
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          const nextRoster = sortRoster([...t.roster, created]);
          return {
            ...t,
            roster: nextRoster,
            memberCount: nextRoster.length,
          };
        }),
      }));
      return created;
    },
    []
  );

  const bulkAddRosterMembers = useCallback(
    (teamId: string, members: Omit<RosterMember, 'id'>[]): number => {
      if (members.length === 0) return 0;
      const created = members.map((m, i) => ({
        ...m,
        id: `${slugify(teamId)}-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      }));
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          const nextRoster = sortRoster([...t.roster, ...created]);
          return {
            ...t,
            roster: nextRoster,
            memberCount: nextRoster.length,
          };
        }),
      }));
      return created.length;
    },
    []
  );

  const updateRosterMember = useCallback(
    (
      teamId: string,
      memberId: string,
      patch: Partial<Omit<RosterMember, 'id'>>
    ) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          const nextRoster = sortRoster(
            t.roster.map((m) => (m.id === memberId ? { ...m, ...patch } : m))
          );
          return { ...t, roster: nextRoster };
        }),
      }));
    },
    []
  );

  const moveRosterMember = useCallback(
    (fromTeamId: string, toTeamId: string, memberId: string) => {
      if (fromTeamId === toTeamId) return;
      setState((prev) => {
        const sourceTeam = prev.teams.find((t) => t.id === fromTeamId);
        const member = sourceTeam?.roster.find((m) => m.id === memberId);
        if (!member) return prev;
        return {
          ...prev,
          teams: prev.teams.map((t) => {
            if (t.id === fromTeamId) {
              const nextRoster = t.roster.filter((m) => m.id !== memberId);
              return { ...t, roster: nextRoster, memberCount: nextRoster.length };
            }
            if (t.id === toTeamId) {
              const nextRoster = sortRoster([...t.roster, member]);
              return { ...t, roster: nextRoster, memberCount: nextRoster.length };
            }
            return t;
          }),
        };
      });
    },
    []
  );

  const deleteRosterMember = useCallback((teamId: string, memberId: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => {
        if (t.id !== teamId) return t;
        const nextRoster = t.roster.filter((m) => m.id !== memberId);
        return {
          ...t,
          roster: nextRoster,
          memberCount: nextRoster.length,
        };
      }),
    }));
  }, []);

  const clearTeamRoster = useCallback((teamId: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) =>
        t.id === teamId ? { ...t, roster: [], memberCount: 0 } : t
      ),
    }));
  }, []);

  const importLeagueState = useCallback(
    (data: LeagueState): { ok: true } | { ok: false; error: string } => {
      if (
        !data ||
        typeof data !== 'object' ||
        !data.config ||
        !Array.isArray(data.teams) ||
        !Array.isArray(data.sports) ||
        !Array.isArray(data.games)
      ) {
        return {
          ok: false,
          error: 'Invalid JSON format. Expected config, teams, sports, and games arrays.',
        };
      }
      setState({
        ...data,
        teams: data.teams.map((t) => ({
          ...t,
          roster: Array.isArray(t.roster) ? t.roster : [],
        })),
      });
      return { ok: true };
    },
    []
  );

  const exportLeagueState = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const resetToDefaults = useCallback(() => {
    setState(getDefaultLeagueState());
    setAttendance({});
  }, []);

  const value = useMemo<LeagueContextValue>(
    () => ({
      config: state.config,
      teams: state.teams,
      sports: state.sports,
      games: state.games,
      attendance,
      activeAttendanceGameId,
      toggleGameAttendance,
      openGameAttendance,
      closeGameAttendance,
      isAdmin,
      hasPasscode: passcode !== null,
      loginAdmin,
      enterAdminDirect,
      logoutAdmin,
      updateAdminPasscode,
      clearAdminPasscode,
      addGame,
      updateGame,
      deleteGame,
      updateConfig,
      updateDefaultCupPoints,
      applyDefaultCupPointsToAllSports,
      updateSportCupPoints,
      updateSport,
      addSport,
      deleteSport,
      addTeam,
      updateTeam,
      deleteTeam,
      addRosterMember,
      bulkAddRosterMembers,
      updateRosterMember,
      moveRosterMember,
      deleteRosterMember,
      clearTeamRoster,
      importLeagueState,
      exportLeagueState,
      resetToDefaults,
    }),
    [
      state,
      attendance,
      activeAttendanceGameId,
      toggleGameAttendance,
      openGameAttendance,
      closeGameAttendance,
      isAdmin,
      passcode,
      loginAdmin,
      enterAdminDirect,
      logoutAdmin,
      updateAdminPasscode,
      clearAdminPasscode,
      addGame,
      updateGame,
      deleteGame,
      updateConfig,
      updateDefaultCupPoints,
      applyDefaultCupPointsToAllSports,
      updateSportCupPoints,
      updateSport,
      addSport,
      deleteSport,
      addTeam,
      updateTeam,
      deleteTeam,
      addRosterMember,
      bulkAddRosterMembers,
      updateRosterMember,
      moveRosterMember,
      deleteRosterMember,
      clearTeamRoster,
      importLeagueState,
      exportLeagueState,
      resetToDefaults,
    ]
  );

  return <LeagueContext.Provider value={value}>{children}</LeagueContext.Provider>;
}

export function useLeague(): LeagueContextValue {
  const ctx = useContext(LeagueContext);
  if (!ctx) {
    throw new Error('useLeague must be used inside a LeagueProvider');
  }
  return ctx;
}
