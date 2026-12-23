import { useMemo, useState } from 'react';

type DiffLineKind = 'equal' | 'removed' | 'added';

interface DiffRow {
  kind: DiffLineKind;
  oldLine: number | null;
  newLine: number | null;
  text: string;
}

interface SideBySideRow {
  leftLine: number | null;
  leftText: string;
  leftKind: 'equal' | 'removed' | 'empty';
  rightLine: number | null;
  rightText: string;
  rightKind: 'equal' | 'added' | 'empty';
}

function computeLineDiff(original: string, modified: string): DiffRow[] {
  const a = original.split('\n');
  const b = modified.split('\n');
  const m = a.length;
  const n = b.length;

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

function buildSideBySideRows(rows: readonly DiffRow[]): SideBySideRow[] {
  const result: SideBySideRow[] = [];
  let idx = 0;

  while (idx < rows.length) {
    const row = rows[idx];
    if (row.kind === 'equal') {
      result.push({
        leftLine: row.oldLine,
        leftText: row.text,
        leftKind: 'equal',
        rightLine: row.newLine,
        rightText: row.text,
        rightKind: 'equal',
      });
      idx += 1;
      continue;
    }

    const removed: DiffRow[] = [];
    const added: DiffRow[] = [];

    while (idx < rows.length && rows[idx].kind === 'removed') {
      removed.push(rows[idx]);
      idx += 1;
    }
    while (idx < rows.length && rows[idx].kind === 'added') {
      added.push(rows[idx]);
      idx += 1;
    }

    const maxLen = Math.max(removed.length, added.length);
    for (let k = 0; k < maxLen; k += 1) {
      const rem = removed[k];
      const add = added[k];
      result.push({
        leftLine: rem?.oldLine ?? null,
        leftText: rem?.text ?? '',
        leftKind: rem ? 'removed' : 'empty',
        rightLine: add?.newLine ?? null,
        rightText: add?.text ?? '',
        rightKind: add ? 'added' : 'empty',
      });
    }
  }

  return result;
}

interface LineDiffViewerProps {
  original: string;
  modified: string;
  originalLabel?: string;
  modifiedLabel?: string;
  defaultMode?: 'split' | 'unified';
}

export function LineDiffViewer({
  original,
  modified,
  originalLabel = 'Buggy Code',
  modifiedLabel = 'Fixed Code',
  defaultMode = 'split',
}: LineDiffViewerProps) {
  const [mode, setMode] = useState<'split' | 'unified'>(defaultMode);
  const rows = useMemo(() => computeLineDiff(original, modified), [original, modified]);
  const splitRows = useMemo(() => buildSideBySideRows(rows), [rows]);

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
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="font-medium text-rose-300">{originalLabel}</span>
            <span className="text-slate-600">→</span>
            <span className="font-medium text-emerald-300">{modifiedLabel}</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-rose-400">−{stats.removed}</span>
            <span className="text-emerald-400">+{stats.added}</span>
          </div>
        </div>

        <div className="inline-flex rounded-md border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMode('split')}
            className={`rounded px-2 py-0.5 font-medium transition-colors ${
              mode === 'split'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setMode('unified')}
            className={`rounded px-2 py-0.5 font-medium transition-colors ${
              mode === 'unified'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Unified
          </button>
        </div>
      </div>

      {mode === 'split' ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-mono text-xs leading-6">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/60 text-[11px] text-slate-400">
                <th className="w-9 border-r border-slate-800/70 px-1.5 py-1 text-right font-normal">
                  #
                </th>
                <th className="w-1/2 border-r border-slate-700 px-2.5 py-1 text-left font-medium text-rose-300">
                  {originalLabel}
                </th>
                <th className="w-9 border-r border-slate-800/70 px-1.5 py-1 text-right font-normal">
                  #
                </th>
                <th className="w-1/2 px-2.5 py-1 text-left font-medium text-emerald-300">
                  {modifiedLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {splitRows.map((row, idx) => {
                const leftBg =
                  row.leftKind === 'removed'
                    ? 'bg-rose-500/12 text-rose-200'
                    : row.leftKind === 'empty'
                      ? 'bg-slate-900/50 text-slate-700'
                      : 'text-slate-300';
                const rightBg =
                  row.rightKind === 'added'
                    ? 'bg-emerald-500/12 text-emerald-200'
                    : row.rightKind === 'empty'
                      ? 'bg-slate-900/50 text-slate-700'
                      : 'text-slate-300';

                return (
                  <tr key={`sbs-${idx}`} className="align-top">
                    <td
                      className={`select-none border-r border-slate-800/70 px-1.5 text-right tabular-nums text-slate-500 ${leftBg}`}
                    >
                      {row.leftLine ?? ''}
                    </td>
                    <td className={`whitespace-pre border-r border-slate-700 px-2.5 ${leftBg}`}>
                      {row.leftKind === 'removed' ? `− ${row.leftText}` : row.leftText || ' '}
                    </td>
                    <td
                      className={`select-none border-r border-slate-800/70 px-1.5 text-right tabular-nums text-slate-500 ${rightBg}`}
                    >
                      {row.rightLine ?? ''}
                    </td>
                    <td className={`whitespace-pre px-2.5 ${rightBg}`}>
                      {row.rightKind === 'added' ? `+ ${row.rightText}` : row.rightText || ' '}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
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
      )}
    </div>
  );
}
