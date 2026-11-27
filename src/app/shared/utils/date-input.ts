/** Conversions between `Date` and the values of `<input type="date">` / `<input type="time">`. */

const pad = (n: number) => String(n).padStart(2, '0');

/** Local date as "2026-11-25". */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "2026-11-25" (+ optional "09:30") → local Date. */
export function fromDateInputValue(value: string, time = '00:00'): Date {
  const [year, month, day] = value.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

/** "2026-11-25" + `days` → "2026-11-26". */
export function addDaysToDateInput(value: string, days: number): string {
  const date = fromDateInputValue(value);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
}

/** Local time as "09:00". */
export function toTimeInputValue(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Local date-time for `<input type="datetime-local">`: "2026-11-25T09:00". */
export function toDateTimeInputValue(date: Date): string {
  return `${toDateInputValue(date)}T${toTimeInputValue(date)}`;
}

export function fromDateTimeInputValue(value: string): Date {
  const [date, time] = value.split('T');
  return fromDateInputValue(date, time);
}
