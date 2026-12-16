import { Component, computed, Input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  ScheduleEvent,
  WEEKDAY_LABELS,
  MONTH_NAMES,
  CalendarDay,
} from '../../models/dashboard.model';

@Component({
  selector: 'app-schedule-panel',
  imports: [MatIconModule],
  templateUrl: './schedule-panel.html',
  styleUrl: './schedule-panel.scss',
})
export class SchedulePanel {
  /** Events to mark on the grid; optional so a real API can wire in later. */
  @Input() set events(events: ScheduleEvent[] | undefined) {
    this._events = events ?? [];
  }
  private _events: ScheduleEvent[] = [];

  /** Selected month anchor — defaults to the current month. */
  readonly visibleMonth = signal<Date>(new Date());

  readonly weekdayLabels = WEEKDAY_LABELS;

  readonly monthLabel = computed(
    () => `${MONTH_NAMES[this.visibleMonth().getMonth()]} ${this.visibleMonth().getFullYear()}`,
  );

  readonly calendarDays = computed<CalendarDay[]>(() => {
    const anchor = this.visibleMonth();
    const year = anchor.getFullYear();
    const month = anchor.getMonth();

    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const firstOfMonth = new Date(year, month, 1);
    const gridStart = new Date(firstOfMonth);
    gridStart.setDate(1 - firstOfMonth.getDay()); // back to the first Sunday

    const days: CalendarDay[] = [];
    const eventDates = new Set(this._events.map((e) => e.date));

    for (let i = 0; i < 42; i++) {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + i);
      const iso = this.toIsoDate(date);

      days.push({
        date,
        dayOfMonth: date.getDate(),
        inMonth: date.getMonth() === month,
        isToday: date.getTime() === startOfToday.getTime(),
        hasEvent: eventDates.has(iso),
      });
    }

    return days;
  });

  hasEvents = computed(() => this.calendarDays().some((d) => d.hasEvent));

  previousMonth(): void {
    const anchor = this.visibleMonth();
    this.visibleMonth.set(new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1));
  }

  nextMonth(): void {
    const anchor = this.visibleMonth();
    this.visibleMonth.set(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1));
  }

  goToToday(): void {
    const today = new Date();
    this.visibleMonth.set(new Date(today.getFullYear(), today.getMonth(), 1));
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
