const MONTHS_SR = [
  'јануар', 'фебруар', 'март', 'април', 'мај', 'јун',
  'јул', 'август', 'септембар', 'октобар', 'новембар', 'децембар'
];
const DAYS_SR = [
  'Недеља', 'Понедељак', 'Уторак', 'Среда', 'Четвртак', 'Петак', 'Субота'
];

export function formatDateSr(date) {
  const d = date instanceof Date ? date : new Date(date);
  const dayName = DAYS_SR[d.getDay()];
  const day = d.getDate();
  const month = MONTHS_SR[d.getMonth()];
  const year = d.getFullYear();
  return `${dayName}, ${day}. ${month} ${year}.`;
}

export function formatDateShortSr(date) {
  const d = date instanceof Date ? date : new Date(date);
  const day = d.getDate();
  const month = MONTHS_SR[d.getMonth()];
  const year = d.getFullYear();
  return `${day}. ${month} ${year}.`;
}

export function formatDateSlotSr(date) {
  const d = date instanceof Date ? date : new Date(date);
  const dayName = DAYS_SR[d.getDay()];
  const day = d.getDate();
  const month = MONTHS_SR[d.getMonth()];
  return `${dayName}, ${day}. ${month}`;
}

export function todaySr() {
  return formatDateSr(new Date());
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Добро јутро, оче.';
  if (h < 18) return 'Добар дан, оче.';
  return 'Добро вече, оче.';
}

export function parseISODate(str) {
  return new Date(str);
}
