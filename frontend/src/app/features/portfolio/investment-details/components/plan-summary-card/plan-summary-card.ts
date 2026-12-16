import { Component, Input } from '@angular/core';
import { PlanSummaryItem } from '../../../shared/models/portfolio.model';

@Component({
  selector: 'app-plan-summary-card',
  imports: [],
  templateUrl: './plan-summary-card.html',
  styleUrl: './plan-summary-card.scss',
})
export class PlanSummaryCard {
  @Input() items: PlanSummaryItem[] = [];
}
