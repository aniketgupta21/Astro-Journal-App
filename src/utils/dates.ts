import dayjs from 'dayjs';

export const DATE_KEY_FORMAT = 'YYYY-MM-DD';

export function getTodayKey(): string {
  return dayjs().format(DATE_KEY_FORMAT);
}

export function formatDateHuman(dateKey: string): string {
  return dayjs(dateKey, DATE_KEY_FORMAT).format('ddd, DD MMM YYYY');
}

export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey();
}
