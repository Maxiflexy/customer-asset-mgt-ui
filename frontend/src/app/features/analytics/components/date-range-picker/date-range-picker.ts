import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import moment from 'moment';

interface CalendarDay {
  date: moment.Moment;
  inCurrentMonth: boolean;
  isToday: boolean;
}

interface DateRangePickerData {
  from: string;
  to: string;
}

export interface DateRangeResult {
  from: string;
  to: string;
}

@Component({
  selector: 'app-date-range-picker',
  standalone: true,
  imports: [NgClass, MatIconModule],
  templateUrl: './date-range-picker.html',
  styleUrl: './date-range-picker.scss',
})
export class DateRangePicker implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<DateRangePicker>);
  private readonly data = inject<DateRangePickerData>(MAT_DIALOG_DATA);

  readonly DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  private readonly MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  leftMonthStart = signal<moment.Moment>(moment().startOf('month'));
  readonly rightMonthStart = computed(() => this.leftMonthStart().clone().add(1, 'month'));

  startDate = signal<moment.Moment | null>(null);
  endDate = signal<moment.Moment | null>(null);
  hoveredDate = signal<moment.Moment | null>(null);

  readonly leftDays = computed(() => this.buildCalendarDays(this.leftMonthStart()));
  readonly rightDays = computed(() => this.buildCalendarDays(this.rightMonthStart()));

  ngOnInit(): void {
    if (this.data?.from) this.startDate.set(moment(this.data.from));
    if (this.data?.to) this.endDate.set(moment(this.data.to));
  }

  get leftMonthLabel(): string {
    const m = this.leftMonthStart();
    return `${this.MONTH_NAMES[m.month()]} ${m.year()}`;
  }

  get rightMonthLabel(): string {
    const m = this.rightMonthStart();
    return `${this.MONTH_NAMES[m.month()]} ${m.year()}`;
  }

  prevMonth(): void {
    this.leftMonthStart.update((m) => m.clone().subtract(1, 'month'));
  }

  nextMonth(): void {
    this.leftMonthStart.update((m) => m.clone().add(1, 'month'));
  }

  onDayClick(day: CalendarDay): void {
    if (!day.inCurrentMonth) return;
    const start = this.startDate();
    const end = this.endDate();

    if (!start || (start && end)) {
      this.startDate.set(day.date.clone());
      this.endDate.set(null);
    } else {
      if (day.date.isBefore(start, 'day')) {
        this.endDate.set(start.clone());
        this.startDate.set(day.date.clone());
      } else {
        this.endDate.set(day.date.clone());
      }
    }
  }

  onDayHover(day: CalendarDay): void {
    this.hoveredDate.set(day.date.clone());
  }

  isStart(day: CalendarDay): boolean {
    const start = this.startDate();
    return !!start && day.date.isSame(start, 'day');
  }

  isEnd(day: CalendarDay): boolean {
    const end = this.endDate();
    return !!end && day.date.isSame(end, 'day');
  }

  isInRange(day: CalendarDay): boolean {
    const start = this.startDate();
    const end = this.endDate() ?? (start ? this.hoveredDate() : null);
    if (!start || !end) return false;
    const lo = start.isBefore(end) ? start : end;
    const hi = start.isBefore(end) ? end : start;
    return day.date.isAfter(lo, 'day') && day.date.isBefore(hi, 'day');
  }

  isSelected(day: CalendarDay): boolean {
    return this.isStart(day) || this.isEnd(day);
  }

  get canApply(): boolean {
    return !!this.startDate() && !!this.endDate();
  }

  apply(): void {
    const start = this.startDate();
    const end = this.endDate();
    if (!start || !end) return;
    this.dialogRef.close({
      from: start.format('YYYY-MM-DD'),
      to: end.format('YYYY-MM-DD'),
    } satisfies DateRangeResult);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  private buildCalendarDays(monthStart: moment.Moment): CalendarDay[] {
    const days: CalendarDay[] = [];
    const today = moment().startOf('day');
    const startOfGrid = monthStart.clone().startOf('week');
    const endOfGrid = monthStart.clone().endOf('month').endOf('week');

    const cursor = startOfGrid.clone();
    while (cursor.isSameOrBefore(endOfGrid, 'day')) {
      days.push({
        date: cursor.clone(),
        inCurrentMonth: cursor.month() === monthStart.month(),
        isToday: cursor.isSame(today, 'day'),
      });
      cursor.add(1, 'day');
    }
    return days;
  }
}
