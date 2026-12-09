import type { RosterMember, Team } from '../types/league';

export type AttendanceMap = Record<string, string[]>;

export interface AttendanceRosterItem {
  member: RosterMember;
  isGoing: boolean;
}

/**
 * Pure toggle helper: adds memberId to gameId's attendance list if absent,
 * or removes it if already present. Never mutates the input map.
 */
export function toggleAttendanceMember(
  attendance: AttendanceMap,
  gameId: string,
  memberId: string
): AttendanceMap {
  const current = attendance[gameId] ?? [];
  const exists = current.includes(memberId);
  const nextList = exists
    ? current.filter((id) => id !== memberId)
    : [...current, memberId];

  if (nextList.length === 0) {
    const rest = { ...attendance };
    delete rest[gameId];
    return rest;
  }

  return {
    ...attendance,
    [gameId]: nextList,
  };
}

/**
 * Sorts a team's roster so all checked ("going") players appear at the top
 * (sorted cleanly by lastName, then firstName), followed by unchecked players
 * (also sorted cleanly by lastName, then firstName).
 */
export function sortAttendanceRoster(
  roster: RosterMember[],
  goingMemberIds: ReadonlySet<string>
): AttendanceRosterItem[] {
  return [...roster]
    .sort((a, b) => {
      const aGoing = goingMemberIds.has(a.id) ? 0 : 1;
      const bGoing = goingMemberIds.has(b.id) ? 0 : 1;
      if (aGoing !== bGoing) return aGoing - bGoing;
      return (
        a.lastName.localeCompare(b.lastName) ||
        a.firstName.localeCompare(b.firstName)
      );
    })
    .map((member) => ({
      member,
      isGoing: goingMemberIds.has(member.id),
    }));
}

/**
 * Filters a sorted attendance roster by free-text query (matches first name,
 * last name, full name, "Last, First", or class year).
 */
export function filterAttendanceRoster(
  items: AttendanceRosterItem[],
  query: string
): AttendanceRosterItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(({ member }) => {
    const full = `${member.firstName} ${member.lastName}`.toLowerCase();
    const rev = `${member.lastName}, ${member.firstName}`.toLowerCase();
    const year = member.year.toLowerCase();
    return full.includes(q) || rev.includes(q) || year.includes(q);
  });
}

/**
 * Counts how many valid roster members on a specific team are marked going for a game.
 */
export function getTeamGoingCount(
  team: Team,
  goingMemberIds: ReadonlySet<string>
): number {
  let count = 0;
  for (const member of team.roster) {
    if (goingMemberIds.has(member.id)) count += 1;
  }
  return count;
}

/**
 * Counts total valid roster members across both playing teams marked going for a game.
 */
export function getGameGoingCount(
  homeTeam: Team,
  awayTeam: Team,
  attendance: AttendanceMap,
  gameId: string
): number {
  const ids = attendance[gameId];
  if (!ids || ids.length === 0) return 0;
  const set = new Set(ids);
  return getTeamGoingCount(homeTeam, set) + getTeamGoingCount(awayTeam, set);
}
