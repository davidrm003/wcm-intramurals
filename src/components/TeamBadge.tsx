import type { Team } from '../types/league';

interface TeamBadgeProps {
  team: Team;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<TeamBadgeProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px] rounded-md',
  sm: 'h-7 w-7 text-[10px] rounded-md',
  md: 'h-9 w-9 text-xs rounded-lg',
  lg: 'h-14 w-14 text-lg rounded-xl',
};

export function TeamBadge({ team, size = 'md' }: TeamBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-display font-extrabold tracking-wide text-white shadow-xs ring-1 ring-black/10 ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: team.color }}
      aria-hidden="true"
    >
      {team.abbreviation}
    </span>
  );
}
