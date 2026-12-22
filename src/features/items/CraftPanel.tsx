import { useState } from 'react';
import { useI18n } from '@/i18n';
import { planCraft, sortTotals } from '@/lib/crafting';
import type { Recipe } from '@/lib/gameData';
import { QuantityField } from '@/ui/QuantityField';
import { Fact } from './Fact';
import { ItemSlots } from '@/ui/ItemSlots';
import styles from './Items.module.css';

export function CraftPanel({ recipe }: { recipe: Recipe }) {
  const { t, number, duration } = useI18n();
  const [wanted, setWanted] = useState(recipe.makes);
  const [toRaw, setToRaw] = useState(false);
  const plan = planCraft(recipe, wanted);

  return (
    <section className="panel">
      <h2>{t('craft')}</h2>
      <dl className={styles.facts}>
        <Fact label={t('workbench')}>
          {recipe.workbench ? t('workbench_n', { n: recipe.workbench }) : t('workbench_none')}
        </Fact>
        <Fact label={t('makes')}>{number(recipe.makes)}</Fact>
        <Fact label={t('craft_time')}>{duration(recipe.seconds)}</Fact>
      </dl>
      <div className="row">
        <QuantityField label={t('how_many')} initial={recipe.makes} onChange={setWanted} />
        <label className="check">
          <input
            type="checkbox"
            checked={toRaw}
            onChange={(event) => {
              setToRaw(event.target.checked);
            }}
          />
          {t('to_raw')}
        </label>
      </div>
      <p className="muted" role="status">
        {t('crafts_count', { c: number(plan.crafts), got: number(plan.made) })} {t('time_total')}{' '}
        {duration(plan.seconds)}
      </p>
      <ItemSlots
        entries={(toRaw ? sortTotals(plan.raw) : [...plan.ingredients]).map(([id, quantity]) => ({
          id,
          amount: number(Math.ceil(quantity - 1e-9)),
        }))}
      />
    </section>
  );
}
