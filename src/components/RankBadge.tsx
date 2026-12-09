interface RankBadgeProps {
  rank: number;
  isTied?: boolean;
  size?: 'sm' | 'md';
}

export function RankBadge({ rank, isTied = false, size = 'md' }: RankBadgeProps) {
  const label = isTied ? `T${rank}` : `${rank}`;

  let tone = 'bg-slate-100 text-slate-700 ring-slate-200/80';
  if (rank === 1) {
    tone = 'bg-amber-100 text-amber-900 ring-amber-300/80';
  } else if (rank === 2) {
    tone = 'bg-slate-200 text-slate-800 ring-slate-300';
  } else if (rank === 3) {
    tone = 'bg-orange-100 text-orange-900 ring-orange-300/80';
  }

  const sizeClass =
    size === 'sm' ? 'h-6 min-w-6 px-1.5 text-xs' : 'h-7 min-w-7 px-2 text-sm';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-display font-bold tabular-nums ring-1 ${tone} ${sizeClass}`}
    >
      {label}
    </span>
  );
}
