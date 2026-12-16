import { Component, Input } from '@angular/core';
import { CURRENCY_SYMBOLS, CurrencyType, DigitCarousel } from '../../../../shared';

@Component({
  selector: 'app-dashboard-summary-card',
  imports: [DigitCarousel],
  templateUrl: './dashboard-summary-card.html',
  styleUrl: './dashboard-summary-card.scss',
})
export class DashboardSummaryCard {
  @Input() label = '';
  @Input() totalValue = 0;
  @Input() currencyCode: CurrencyType = 'NGN';
  @Input() hidden = false;

  readonly currencySymbols = CURRENCY_SYMBOLS;
}
