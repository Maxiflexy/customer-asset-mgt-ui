import { Component, Input } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ChartConfiguration } from 'chart.js';
import { AssetAllocationSlice } from '../../../../shared/models/portfolio.model';
import { ChartComponent, ReplacePipe } from '../../../../../../shared';

@Component({
  selector: 'app-asset-allocation-card',
  imports: [ChartComponent, ReplacePipe, TitleCasePipe],
  templateUrl: './asset-allocation-card.html',
  styleUrl: './asset-allocation-card.scss',
})
export class AssetAllocationCard {
  @Input() slices: AssetAllocationSlice[] = [];
  @Input() activeInvestmentCount = 0;

  private configuredSlices: AssetAllocationSlice[] | null = null;
  private cachedConfig: ChartConfiguration<'doughnut'> | null = null;

  get chartConfig(): ChartConfiguration<'doughnut'> {
    if (this.cachedConfig && this.configuredSlices === this.slices) {
      return this.cachedConfig;
    }

    this.configuredSlices = this.slices;
    this.cachedConfig = {
      type: 'doughnut',
      data: {
        labels: this.slices.map((slice) => slice.label),
        datasets: [
          {
            data: this.slices.map((slice) => slice.percentage),
            backgroundColor: this.slices.map((slice) => slice.color),
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '67%',
        plugins: { legend: { display: false } },
      },
    };

    return this.cachedConfig;
  }
}
