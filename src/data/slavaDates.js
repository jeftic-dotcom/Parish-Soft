// Approximate calendar dates for major slavas (month is 0-indexed)
export const SLAVA_DATES = {
  'Никољдан': { month: 11, day: 19 },
  'Свети Никола': { month: 11, day: 19 },
  'Свети Сава': { month: 0, day: 27 },
  'Ђурђевдан': { month: 4, day: 6 },
  'Свети Георгије': { month: 4, day: 6 },
  'Свети Архангел Михаил': { month: 10, day: 21 },
  'Митровдан': { month: 10, day: 8 },
  'Свети Димитрије': { month: 10, day: 8 },
  'Петровдан': { month: 6, day: 12 },
  'Свети Петар и Павле': { month: 6, day: 12 },
  'Свети Јован Крститељ': { month: 0, day: 20 },
  'Свети Јован Богослов': { month: 4, day: 21 },
  'Свети Лука': { month: 9, day: 31 },
  'Свети Марко': { month: 3, day: 25 },
  'Свети Стефан': { month: 11, day: 27 },
  'Свети Василије': { month: 0, day: 14 },
  'Свети Александар': { month: 2, day: 30 },
  'Свети Тома': { month: 9, day: 19 },
  'Свети Три Јерарха': { month: 1, day: 12 },
  'Часни Крст': { month: 8, day: 27 },
  'Крстовдан': { month: 8, day: 27 },
  'Ваведење': { month: 10, day: 21 },
  'Велика Госпојина': { month: 7, day: 28 },
  'Мала Госпојина': { month: 8, day: 21 },
  'Покров Пресвете Богородице': { month: 9, day: 14 },
  'Вознесење': { month: 4, day: 29 },
  'Духови': { month: 5, day: 8 },
  'Тројичиндан': { month: 5, day: 15 },
  'Лазарева субота': { month: 3, day: 19 },
  'Рођење Христово (Божић)': { month: 0, day: 7 },
};

export const SLAVA_LIST = [
  'Ваведење',
  'Велика Госпојина',
  'Вознесење',
  'Духови',
  'Ђурђевдан',
  'Крстовдан',
  'Лазарева субота',
  'Мала Госпојина',
  'Митровдан',
  'Никољдан',
  'Петровдан',
  'Покров Пресвете Богородице',
  'Рођење Христово (Божић)',
  'Свети Александар',
  'Свети Архангел Михаил',
  'Свети Василије',
  'Свети Георгије',
  'Свети Димитрије',
  'Свети Јован Богослов',
  'Свети Јован Крститељ',
  'Свети Лука',
  'Свети Марко',
  'Свети Никола',
  'Свети Петар и Павле',
  'Свети Сава',
  'Свети Стефан',
  'Свети Тома',
  'Свети Три Јерарха',
  'Тројичиндан',
  'Часни Крст',
];

export function getSlavaDaysUntil(slavaName) {
  const entry = SLAVA_DATES[slavaName];
  if (!entry) return null;
  const today = new Date();
  const thisYear = today.getFullYear();
  let slava = new Date(thisYear, entry.month, entry.day);
  if (slava < today) slava = new Date(thisYear + 1, entry.month, entry.day);
  return Math.floor((slava - today) / (1000 * 60 * 60 * 24));
}

export function isSlavaSoon(slavaName, days = 30) {
  const d = getSlavaDaysUntil(slavaName);
  return d !== null && d <= days;
}
