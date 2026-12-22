import { useItemNames } from '@/features/items/useItemNames';
import { useI18n, type MessageKey } from '@/i18n';

/** Building blocks are not items, so their names are kept with the other translations. */
const BLOCKS: Partial<Record<string, MessageKey>> = {
  'wall.wood': 'wall_wood',
  'wall.stone': 'wall_stone',
  'wall.metal': 'wall_metal',
  'wall.armored': 'wall_armored',
};

export function useTargetName() {
  const { t } = useI18n();
  const { fullName } = useItemNames();
  return (id: string) => {
    const block = BLOCKS[id];
    return block ? t(block) : fullName(id);
  };
}
