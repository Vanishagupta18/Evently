import type { ReactNode } from 'react';
import { panel } from './styles';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T extends { id: number }>({ columns, rows, empty }: { columns: Column<T>[]; rows: T[]; empty?: ReactNode }) {
  return (
    <div className={`${panel} overflow-hidden`}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-border bg-surface-muted">
            <tr>
              {columns.map((c) => <th key={c.header} scope="col" className="px-md py-md font-label text-label-sm text-on-surface-muted">{c.header}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors duration-state-change hover:bg-background">
                {columns.map((c) => <td key={c.header} className={`px-md py-md ${c.className ?? 'text-body-sm text-text-secondary'}`}>{c.cell(row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && empty}
    </div>
  );
}

export const strong = 'font-label text-label-lg text-on-surface';
export const numeric = 'text-body-md text-on-surface tabular-nums whitespace-nowrap';
