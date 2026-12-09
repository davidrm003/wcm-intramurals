import type { GameOutcome } from '../types/league';

interface FormPillsProps {
  results: GameOutcome[];
}

export function FormPills({ results }: FormPillsProps) {
  if (results.length === 0) {
    return <span className="text-xs text-slate-400">—</span>;
  }

  return (
    <div className="inline-flex items-center gap-1" aria-label={`Recent form: ${results.join(', ')}`}>
      {results.map((r, i) => {
        const tone =
          r === 'W'
            ? 'bg-emerald-600 text-white'
            : r === 'L'
              ? 'bg-rose-100 text-rose-700 ring-1 ring-rose-200'
              : 'bg-slate-200 text-slate-700';
        return (
          <span
            key={`${r}-${i}`}
            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${tone}`}
          >
            {r}
          </span>
        );
      })}
    </div>
  );
}
