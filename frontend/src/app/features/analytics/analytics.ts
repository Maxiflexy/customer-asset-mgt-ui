import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ChartComponent, MoneyPipe } from '../../shared';
import { MatIconModule } from '@angular/material/icon';
import { AnalyticsDataPoint, AnalyticsRequest } from './models/analytics.model';
import { DecimalPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { ChartConfiguration } from 'chart.js';
import moment from 'moment';
import { DateRangePicker } from './components/date-range-picker/date-range-picker';
import { AnalyticsStore } from './store/analytics.store';

type PeriodFilter = '3m' | '6m' | '1y' | 'custom';

@Component({
  selector: 'app-analytics',
  imports: [MatIconModule, MoneyPipe, DecimalPipe, ChartComponent],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
})
export class Analytics implements OnInit {
  readonly store = inject(AnalyticsStore);
  private readonly dialog = inject(MatDialog);

  readonly loading = this.store.loading;

  selectedPeriod = signal<PeriodFilter>('3m');
  customFrom = signal('');
  customTo = signal('');

  monthlyBreakdownPage = signal(0);
  private readonly MONTHLY_PAGE_SIZE = 3;

  readonly totalClaims = computed(() => {
    const summary = this.store.analytics()?.summary;
    return summary?.investmentPurchaseTotal ?? summary?.totalClaims ?? 0;
  });

  readonly totalPayments = computed(() => {
    const summary = this.store.analytics()?.summary;
    return summary?.liquidationTotal ?? summary?.totalPayments ?? 0;
  });

  readonly claimsChange = computed(
    () => this.store.analytics()?.summary?.claimsPercentageChange ?? 0,
  );
  readonly paymentsChange = computed(
    () => this.store.analytics()?.summary?.paymentsPercentageChange ?? 0,
  );

  readonly flows = computed(() => this.store.analytics()?.flows ?? []);

  readonly monthlyBreakdown = computed(() => {
    return this.flows().map((f) => ({
      period: moment(f.periodStart).format('MMMM'),
      claims: f.purchases ?? 0,
      payments: f.liquidations ?? 0,
      periodStart: f.periodStart,
    }));
  });

  readonly monthlyBreakdownPages = computed(() =>
    Math.max(1, Math.ceil(this.monthlyBreakdown().length / this.MONTHLY_PAGE_SIZE)),
  );

  readonly monthlyBreakdownItems = computed(() => {
    const start = this.monthlyBreakdownPage() * this.MONTHLY_PAGE_SIZE;
    return this.monthlyBreakdown().slice(start, start + this.MONTHLY_PAGE_SIZE);
  });

  readonly performanceChartConfig = computed<ChartConfiguration | null>(() => {
    const flows = this.flows();
    if (!flows.length || this.loading()) return null;

    const performanceData: AnalyticsDataPoint[] = flows.map((f) => ({
      period: moment(f.periodStart).format('MMM'),
      claims: f.purchases ?? 0,
      payments: f.liquidations ?? 0,
    }));
    return this.buildLineChartConfig(performanceData);
  });

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  setPeriod(period: PeriodFilter): void {
    if (period === 'custom') {
      this.openDatePicker();
      return;
    }
    this.selectedPeriod.set(period);
    this.monthlyBreakdownPage.set(0);
    this.loadData();
  }

  openDatePicker(): void {
    const ref = this.dialog.open<
      DateRangePicker,
      { from: string; to: string },
      { from: string; to: string } | null
    >(DateRangePicker, {
      panelClass: 'analytics-dialog',
      hasBackdrop: true,
      data: { from: this.customFrom(), to: this.customTo() },
    });

    ref.afterClosed().subscribe((result) => {
      if (!result) return;
      this.customFrom.set(result.from);
      this.customTo.set(result.to);
      this.selectedPeriod.set('custom');
      this.monthlyBreakdownPage.set(0);
      this.loadData();
    });
  }

  prevMonthlyPage(): void {
    if (this.monthlyBreakdownPage() > 0) {
      this.monthlyBreakdownPage.update((p) => p - 1);
    }
  }

  nextMonthlyPage(): void {
    if (this.monthlyBreakdownPage() < this.monthlyBreakdownPages() - 1) {
      this.monthlyBreakdownPage.update((p) => p + 1);
    }
  }

  formatPageIndicator(page: number, total: number): string {
    return `${String(page + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
  }

  private buildDateRange(): { from: string; to: string } {
    const to = moment().format('YYYY-MM-DD');
    const period = this.selectedPeriod();
    if (period === 'custom') {
      return { from: this.customFrom(), to: this.customTo() };
    }
    const monthsMap: Record<string, number> = { '3m': 3, '6m': 6, '1y': 12 };
    const from = moment()
      .subtract(monthsMap[period] ?? 3, 'months')
      .format('YYYY-MM-DD');
    return { from, to };
  }

  private async loadData(): Promise<void> {
    const { from, to } = this.buildDateRange();
    const request = new AnalyticsRequest({ from, to, currency: 'NGN', granularity: 'MONTHLY' });

    try {
      await this.store.getAnalytics(request);
    } catch (error) {
      console.error('Failed to load analytics', error);
    }
  }

  private buildLineChartConfig(performance: AnalyticsDataPoint[]): ChartConfiguration {
    const TICK_COLOR = '#8f8c89';
    const TOOLTIP_BG = '#1e1b18';
    return {
      type: 'line',
      data: {
        labels: performance.map((d) => d.period),
        datasets: [
          {
            label: 'Claims',
            data: performance.map((d) => d.claims),
            borderColor: '#e8ab38',
            backgroundColor: 'transparent',
            pointBackgroundColor: '#e8ab38',
            pointHoverBackgroundColor: '#e8ab38',
            pointRadius: 2,
            pointHoverRadius: 5,
            tension: 0.3,
            borderWidth: 2,
          },
          {
            label: 'Payments',
            data: performance.map((d) => d.payments),
            borderColor: '#22c55e',
            backgroundColor: 'transparent',
            pointBackgroundColor: '#22c55e',
            pointHoverBackgroundColor: '#22c55e',
            pointRadius: 2,
            pointHoverRadius: 5,
            tension: 0.3,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: TOOLTIP_BG,
            titleColor: TICK_COLOR,
            bodyColor: '#ffffff',
            padding: 12,
            callbacks: {
              label: (ctx) =>
                ` ${ctx.dataset.label}: ₦${Number(ctx.parsed.y).toLocaleString('en-NG')}`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: TICK_COLOR },
            grid: { color: 'rgba(255,255,255,0.05)' },
            border: { dash: [4, 4] },
          },
          y: {
            ticks: {
              color: TICK_COLOR,
              callback: (val) => {
                const n = Number(val);
                if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(0)}M`;
                if (n >= 1_000) return `₦${(n / 1_000).toFixed(0)}K`;
                return `₦${n}`;
              },
            },
            grid: { color: 'rgba(255,255,255,0.05)' },
            border: { dash: [4, 4] },
          },
        },
      },
    };
  }
}
