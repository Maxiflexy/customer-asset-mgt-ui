import { Component, Input } from '@angular/core';
import { AnalyticsLabel } from '../../models/analytics.model';

@Component({
  selector: 'app-analytics-graph-card',
  imports: [],
  templateUrl: './analytics-graph-card.html',
  styleUrl: './analytics-graph-card.scss',
})
export class AnalyticsGraphCard {
  @Input() title = '';
  @Input() labels: AnalyticsLabel[] = [];
}
