import { describe, expect, it } from 'vitest';
import { TEAMS } from '../data/leagueData';
import type { RosterMember } from '../types/league';
import {
  filterAttendanceRoster,
  getGameGoingCount,
  getTeamGoingCount,
  sortAttendanceRoster,
  toggleAttendanceMember,
} from './attendance';

const SAMPLE_ROSTER: RosterMember[] = [
  { id: 'm-1', firstName: 'Eric', lastName: 'Zhao', year: '3rd Year' },
  { id: 'm-2', firstName: 'Mehrose', lastName: 'Ahmad', year: '2nd Year' },
  { id: 'm-3', firstName: 'David', lastName: 'Mastro', year: '1st Year' },
  { id: 'm-4', firstName: 'Hannah', lastName: 'Li', year: '1st Year' },
];

describe('attendance helpers', () => {
  it('toggles a member going and back to unchecked cleanly', () => {
    const empty = {};
    const added = toggleAttendanceMember(empty, 'bb-10', 'm-3');
    expect(added['bb-10']).toEqual(['m-3']);

    const addedSecond = toggleAttendanceMember(added, 'bb-10', 'm-1');
    expect(addedSecond['bb-10']).toEqual(['m-3', 'm-1']);

    const removedFirst = toggleAttendanceMember(addedSecond, 'bb-10', 'm-3');
    expect(removedFirst['bb-10']).toEqual(['m-1']);

    const removedAll = toggleAttendanceMember(removedFirst, 'bb-10', 'm-1');
    expect(removedAll['bb-10']).toBeUndefined();
  });

  it('moves checked players to the top of the roster, sorted alphabetically within each group', () => {
    const going = new Set(['m-1', 'm-3']); // Eric Zhao & David Mastro
    const sorted = sortAttendanceRoster(SAMPLE_ROSTER, going);

    expect(sorted.map((item) => item.member.id)).toEqual([
      'm-3', // Mastro (going, alphabetical first)
      'm-1', // Zhao (going, alphabetical second)
      'm-2', // Ahmad (unchecked, alphabetical first)
      'm-4', // Li (unchecked, alphabetical second)
    ]);
    expect(sorted.map((item) => item.isGoing)).toEqual([true, true, false, false]);
  });

  it('returns unchecked players to alphabetical order when unchecked', () => {
    const going = new Set<string>();
    const sorted = sortAttendanceRoster(SAMPLE_ROSTER, going);

    expect(sorted.map((item) => item.member.lastName)).toEqual([
      'Ahmad',
      'Li',
      'Mastro',
      'Zhao',
    ]);
  });

  it('filters roster items by first name, last name, full name, or class year', () => {
    const sorted = sortAttendanceRoster(SAMPLE_ROSTER, new Set(['m-3']));

    expect(filterAttendanceRoster(sorted, 'mastro').map((i) => i.member.id)).toEqual([
      'm-3',
    ]);
    expect(filterAttendanceRoster(sorted, 'hannah li').map((i) => i.member.id)).toEqual([
      'm-4',
    ]);
    expect(filterAttendanceRoster(sorted, '1st year').map((i) => i.member.id)).toEqual([
      'm-3',
      'm-4',
    ]);
    expect(filterAttendanceRoster(sorted, '   ')).toHaveLength(4);
  });

  it('counts valid going players per team and per game while ignoring stale ids', () => {
    const red = TEAMS.find((t) => t.id === 'red')!;
    const purple = TEAMS.find((t) => t.id === 'purple')!;
    const redFirst = red.roster[0].id;
    const redSecond = red.roster[1].id;
    const purpleFirst = purple.roster[0].id;

    const attendance = {
      'bb-1': [redFirst, redSecond, purpleFirst, 'deleted-member-id'],
    };

    const set = new Set(attendance['bb-1']);
    expect(getTeamGoingCount(red, set)).toBe(2);
    expect(getTeamGoingCount(purple, set)).toBe(1);
    expect(getGameGoingCount(red, purple, attendance, 'bb-1')).toBe(3);
  });
});
