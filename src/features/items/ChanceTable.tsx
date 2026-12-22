import type { CSSProperties, ReactNode } from 'react';
import { useI18n } from '@/i18n';
import styles from './Items.module.css';

interface ChanceTableProps {
  heading: string;
  rows: { key: string; label: ReactNode; amount: string; chance: number }[];
}

export function ChanceTable({ heading, rows }: ChanceTableProps) {
  const { t, decimal } = useI18n();
  const highest = Math.max(...rows.map((row) => row.chance), 1);
  return (
    <table className="table">
      <thead>
        <tr>
          <th scope="col">{heading}</th>
          <th scope="col" className="numeric">
            {t('amount')}
          </th>
          <th scope="col" className="numeric">
            {t('chance')}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <td>{row.label}</td>
            <td className="numeric">{row.amount}</td>
            <td className="numeric">
              {decimal(row.chance)}%
              <span
                className={styles.bar}
                style={{ '--share': `${String((100 * row.chance) / highest)}%` } as CSSProperties}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
