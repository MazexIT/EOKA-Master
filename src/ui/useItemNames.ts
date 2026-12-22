import { useI18n } from '@/i18n';
import { shortNames } from '@/i18n/shortNames';
import { getItem } from '@/lib/gameData';

export function useItemNames() {
  const { language, localName } = useI18n();
  const fullName = (id: string) => {
    const item = getItem(id);
    return item ? localName(item.name) : id;
  };
  return { fullName, shortName: (id: string) => shortNames[id]?.[language] ?? fullName(id) };
}
