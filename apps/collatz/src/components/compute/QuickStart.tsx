/**
 * Famous numbers to start from
 */

const PRESETS: readonly number[] = [27, 97, 871, 6171, 77031, 837799];

export function QuickStart({ onPick }: { readonly onPick: (n: number) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Famous numbers">
      {PRESETS.map((n) => (
        <button key={n} type="button" onClick={() => onPick(n)} className="theme-chip-toggle rounded-md px-2 py-1 text-sm tabular-nums">
          {n.toLocaleString()}
        </button>
      ))}
    </div>
  );
}
