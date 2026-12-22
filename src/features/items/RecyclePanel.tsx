import { useState } from 'react';
import { useI18n } from '@/i18n';
import { recycleYield, sortTotals } from '@/lib/crafting';
import type { Item } from '@/lib/gameData';
import { QuantityField } from '@/ui/QuantityField';
import { ItemSlots } from '@/ui/ItemSlots';

export function RecyclePanel({ item }: { item: Item }) {
  const { t, number, decimal } = useI18n();
  const [quantity, setQuantity] = useState(10);
  return (
    <section>
      <h2>{t('recycle')}</h2>
      <ItemSlots
        entries={(item.recycle ?? []).map(([id, amount, chance]) => ({
          id,
          amount: number(amount),
          note: chance < 100 ? `${decimal(chance)}%` : undefined,
        }))}
      />
      <QuantityField label={t('recycle_how_many')} initial={10} onChange={setQuantity} />
      <p className="muted">{t('recycle_expected')}</p>
      <ItemSlots
        entries={sortTotals(recycleYield(item, quantity)).map(([id, amount]) => ({
          id,
          amount: `≈${decimal(amount)}`,
        }))}
      />
      <p className="muted small-text">{t('recycle_note')}</p>
    </section>
  );
}
