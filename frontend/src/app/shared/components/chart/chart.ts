import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js';

import './chart-registry';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) config!: ChartConfiguration;

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;
  private chartType?: string;

  constructor() {
    afterNextRender(() => this.render());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && this.chart) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    const { type, data, options } = this.config;

    if (this.chart && this.chartType === type) {
      this.chart.data = structuredClone(data);
      this.chart.options = options ?? {};
      this.chart.update();
      return;
    }

    this.chart?.destroy();
    this.chartType = type;
    this.chart = new Chart(this.canvas().nativeElement, {
      type,
      data: structuredClone(data),
      options,
    });
  }
}
