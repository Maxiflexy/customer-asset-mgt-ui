export interface ScheduleEvent {
  /** ISO date, e.g. 2026-06-16 */
  date: string;
  label?: string;
}

export interface CalendarDay {
  date: Date;
  dayOfMonth: number;
  inMonth: boolean;
  isToday: boolean;
  hasEvent: boolean;
}

export const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
