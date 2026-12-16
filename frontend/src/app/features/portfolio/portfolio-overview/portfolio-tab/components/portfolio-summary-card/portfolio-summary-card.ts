import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CURRENCY_SYMBOLS, CurrencyType, DigitCarousel } from '../../../../../../shared';

@Component({
  selector: 'app-portfolio-summary-card',
  imports: [MatIconModule, MatButtonModule, DigitCarousel],
  templateUrl: './portfolio-summary-card.html',
  styleUrl: './portfolio-summary-card.scss',
})
export class PortfolioSummaryCard {
  @Input() title = 'Total Portfolio Value';
  @Input() totalValue = 0;
  @Input() changePercent = 0;
  @Input() currencyCode: CurrencyType = 'NGN';
  /** When true, the value is masked (privacy / "hide my balance") */
  @Input() hidden = false;
  @Input() showInsightsLink = false;
  /** When true, the change badge appears next to the title instead of next to the value */
  @Input() badgeInHeader = false;

  @Output() insightsClick = new EventEmitter<void>();

  readonly currencySymbols = CURRENCY_SYMBOLS;
}
