import type { ReactNode } from 'react';

/** The first column holds names, the rest are values. */
export function SimpleTable({ head, rows }: { head?: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-scroll">
      <table className="table">
        {head && (
          <thead>
            <tr>
              {head.map((title, index) => (
                <th key={title} scope="col" className={index ? 'numeric' : undefined}>
                  {title}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row}>
              {cells.map((cell, index) => (
                <td key={index} className={index ? 'numeric' : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
