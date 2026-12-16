import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  CURRENCY_SYMBOLS,
  CurrencyType,
  DigitCarousel,
  MoneyPipe,
  SmSpinner,
} from '../../../../shared';

@Component({
  selector: 'app-wallet-summary-card',
  imports: [MatIconModule, MatButtonModule, DigitCarousel, SmSpinner],
  templateUrl: './wallet-summary-card.html',
  styleUrl: './wallet-summary-card.scss',
})
export class WalletSummaryCard {
  @Input() totalValue = 0;
  @Input() currencyCode: CurrencyType = 'NGN';
  /** When true, the value is masked (privacy / "hide my balance") */
  @Input() hidden = false;
  @Input() loading = false;

  @Output() insightsClick = new EventEmitter<void>();

  readonly currencySymbols = CURRENCY_SYMBOLS;
}
