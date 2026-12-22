import type { Language } from '.';

/** Labels that the game data has only in English. */
const terms: Partial<Record<string, { uk: string; ru: string }>> = {
  'Attack Rate': { uk: 'Швидкість атаки', ru: 'Скорость атаки' },
  'Range Max': { uk: 'Макс. дальність', ru: 'Макс. дальность' },
  'Attack Radius': { uk: 'Радіус атаки', ru: 'Радиус атаки' },
  'Damage Total': { uk: 'Шкода загалом', ru: 'Урон всего' },
  'Headshot Multiplier': { uk: 'Множник у голову', ru: 'Множитель в голову' },
  Melee: { uk: 'Ближній бій', ru: 'Ближний бой' },
  Bite: { uk: 'Укуси', ru: 'Укусы' },
  Projectile: { uk: 'Кулі та стріли', ru: 'Пули и стрелы' },
  Radiation: { uk: 'Радіація', ru: 'Радиация' },
  Cold: { uk: 'Холод', ru: 'Холод' },
  Explosion: { uk: 'Вибух', ru: 'Взрыв' },
  Hydration: { uk: 'Вода', ru: 'Вода' },
  Calories: { uk: 'Калорії', ru: 'Калории' },
  'Healing Over Time': { uk: 'Поступове лікування', ru: 'Постепенное лечение' },
  Poison: { uk: 'Отрута', ru: 'Яд' },
  'Instant Health': { uk: 'Миттєве здоров’я', ru: 'Мгновенное здоровье' },
  Bleeding: { uk: 'Кровотеча', ru: 'Кровотечение' },
  'Harvest Yield': { uk: 'Видобуток', ru: 'Добыча' },
  'Max Health': { uk: 'Макс. здоров’я', ru: 'Макс. здоровье' },
  'Ore Yield': { uk: 'Видобуток руди', ru: 'Добыча руды' },
  'Scrap Yield': { uk: 'Видобуток скрапу', ru: 'Добыча скрапа' },
  'Wood Yield': { uk: 'Видобуток дерева', ru: 'Добыча дерева' },
  'Rad. Resistance': { uk: 'Захист від радіації', ru: 'Защита от радиации' },
  Cooling: { uk: 'Охолодження', ru: 'Охлаждение' },
  'Max Temperature': { uk: 'Макс. температура', ru: 'Макс. температура' },
  'Crafting Quality': { uk: 'Якість крафту', ru: 'Качество крафта' },
  'Min Temperature': { uk: 'Мін. температура', ru: 'Мин. температура' },
  Warming: { uk: 'Зігрівання', ru: 'Согревание' },
  'Horse Speed': { uk: 'Швидкість коня', ru: 'Скорость лошади' },
  'Vision Clarity': { uk: 'Чіткість зору', ru: 'Чёткость зрения' },
  'Tea Potency': { uk: 'Сила чаю', ru: 'Сила чая' },
  'Nutrition Boost': { uk: 'Поживність', ru: 'Питательность' },
  'Night Vision': { uk: 'Нічний зір', ru: 'Ночное зрение' },
  'Horse Dung Output': { uk: 'Кінський гній', ru: 'Конский навоз' },
  'Farming Genetics': { uk: 'Генетика рослин', ru: 'Генетика растений' },
  Comfort: { uk: 'Комфорт', ru: 'Комфорт' },
  'Bleed Resistance': { uk: 'Захист від кровотечі', ru: 'Защита от кровотечения' },
  'Hunger Capacity': { uk: 'Запас ситості', ru: 'Запас сытости' },
  'Animal Repellent': { uk: 'Відлякує тварин', ru: 'Отпугивает животных' },
  'Livestock Handling': { uk: 'Приручення худоби', ru: 'Приручение скота' },
  'Metabolism Speed': { uk: 'Швидкість метаболізму', ru: 'Скорость метаболизма' },
  Wolf: { uk: 'Вовк', ru: 'Волк' },
  Crocodile: { uk: 'Крокодил', ru: 'Крокодил' },
  'Polar Bear': { uk: 'Білий ведмідь', ru: 'Белый медведь' },
  Bear: { uk: 'Ведмідь', ru: 'Медведь' },
  Panther: { uk: 'Пантера', ru: 'Пантера' },
  Tiger: { uk: 'Тигр', ru: 'Тигр' },
  Pig: { uk: 'Кабан', ru: 'Кабан' },
  Shark: { uk: 'Акула', ru: 'Акула' },
  Deer: { uk: 'Олень', ru: 'Олень' },
  Horse: { uk: 'Кінь', ru: 'Лошадь' },
  Snake: { uk: 'Змія', ru: 'Змея' },
  Chicken: { uk: 'Курка', ru: 'Курица' },
  'Player Corpse': { uk: 'Тіло гравця', ru: 'Тело игрока' },
  Scientist: { uk: 'Науковець', ru: 'Учёный' },
  'Heavy Scientist': { uk: 'Важкий науковець', ru: 'Тяжёлый учёный' },
  'Scientist Corpse': { uk: 'Тіло науковця', ru: 'Тело учёного' },
  'Murderer Corpse': { uk: 'Тіло вбивці', ru: 'Тело убийцы' },
  'Frankensteinpet Corpse': { uk: 'Тіло Франкенштейна', ru: 'Тело Франкенштейна' },
  'Metal Ore': { uk: 'Металева руда', ru: 'Металлическая руда' },
  Stones: { uk: 'Камінь', ru: 'Камень' },
  'Sulfur Ore': { uk: 'Сірчана руда', ru: 'Серная руда' },
  Flesh: { uk: 'Туша', ru: 'Туша' },
  Ore: { uk: 'Руда', ru: 'Руда' },
};

export function gameTerm(label: string, language: Language): string {
  return language === 'en' ? label : (terms[label]?.[language] ?? label);
}

const units: [RegExp, { uk: string; ru: string }][] = [
  [/ over /, { uk: ' за ', ru: ' за ' }],
  [/ hours?$/, { uk: ' год', ru: ' ч' }],
  [/ min$/, { uk: ' хв', ru: ' мин' }],
  [/ sec$/, { uk: ' с', ru: ' с' }],
];

/** Turns "+75 over 30.0 sec" into the current language. */
export function gameValue(value: string, language: Language): string {
  const plain = value.replace(/(\d)\.0\b/g, '$1');
  if (language === 'en') return plain;
  return units
    .reduce((text, [pattern, words]) => text.replace(pattern, words[language]), plain)
    .replace(/(\d)\.(\d)/g, '$1,$2');
}
