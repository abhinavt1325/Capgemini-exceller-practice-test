import { useMemo } from 'react';

type DiffLineKind = 'equal' | 'removed' | 'added';

interface DiffRow {
  kind: DiffLineKind;
  oldLine: number | null;
  newLine: number | null;
  text: string;
}

function computeLineDiff(original: string, modified: string): DiffRow[] {
  const a = original.split('\n');
  const b = modified.split('\n');
  const m = a.length;
  const n = b.length;

  // Standard LCS DP table for minimal line-by-line diffs
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  let oldLine = 1;
  let newLine = 1;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rows.push({ kind: 'equal', oldLine, newLine, text: a[i] });
      i += 1;
      j += 1;
      oldLine += 1;
      newLine += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ kind: 'removed', oldLine, newLine: null, text: a[i] });
      i += 1;
      oldLine += 1;
    } else {
      rows.push({ kind: 'added', oldLine: null, newLine, text: b[j] });
      j += 1;
      newLine += 1;
    }
  }

  while (i < m) {
    rows.push({ kind: 'removed', oldLine, newLine: null, text: a[i] });
    i += 1;
    oldLine += 1;
  }

  while (j < n) {
    rows.push({ kind: 'added', oldLine: null, newLine, text: b[j] });
    j += 1;
    newLine += 1;
  }

  return rows;
}

interface LineDiffViewerProps {
  original: string;
  modified: string;
  originalLabel?: string;
  modifiedLabel?: string;
}

export function LineDiffViewer({
  original,
  modified,
  originalLabel = 'Buggy Code',
  modifiedLabel = 'Fixed Code',
}: LineDiffViewerProps) {
  const rows = useMemo(() => computeLineDiff(original, modified), [original, modified]);

  const stats = useMemo(() => {
    let removed = 0;
    let added = 0;
    for (const row of rows) {
      if (row.kind === 'removed') removed += 1;
      if (row.kind === 'added') added += 1;
    }
    return { removed, added };
  }, [rows]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="font-medium text-rose-300">{originalLabel}</span>
          <span className="text-slate-600">→</span>
          <span className="font-medium text-emerald-300">{modifiedLabel}</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-rose-400">−{stats.removed} removed</span>
          <span className="text-emerald-400">+{stats.added} added</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-xs leading-6 sm:text-[13px]">
          <tbody>
            {rows.map((row, idx) => {
              const rowClass =
                row.kind === 'removed'
                  ? 'bg-rose-500/12 text-rose-200'
                  : row.kind === 'added'
                    ? 'bg-emerald-500/12 text-emerald-200'
                    : 'text-slate-300';

              const gutterClass =
                row.kind === 'removed'
                  ? 'bg-rose-500/10 text-rose-400/80'
                  : row.kind === 'added'
                    ? 'bg-emerald-500/10 text-emerald-400/80'
                    : 'text-slate-600';

              const marker = row.kind === 'removed' ? '−' : row.kind === 'added' ? '+' : ' ';

              return (
                <tr key={`diff-${idx}`} className={rowClass}>
                  <td
                    className={`w-10 select-none border-r border-slate-800/70 px-2 text-right tabular-nums ${gutterClass}`}
                  >
                    {row.oldLine ?? ''}
                  </td>
                  <td
                    className={`w-10 select-none border-r border-slate-800/70 px-2 text-right tabular-nums ${gutterClass}`}
                  >
                    {row.newLine ?? ''}
                  </td>
                  <td className={`w-6 select-none px-2 text-center font-bold ${gutterClass}`}>
                    {marker}
                  </td>
                  <td className="whitespace-pre pr-4">{row.text || ' '}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
