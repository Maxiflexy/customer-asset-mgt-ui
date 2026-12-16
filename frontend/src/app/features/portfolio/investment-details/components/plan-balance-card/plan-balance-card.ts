import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ReplacePipe } from '../../../../../shared/pipes/replace.pipe';
import { TitleCasePipe } from '@angular/common';
import { CURRENCY_SYMBOLS, CurrencyType, DigitCarousel } from '../../../../../shared';

@Component({
  selector: 'app-plan-balance-card',
  imports: [MatIconModule, ReplacePipe, TitleCasePipe, DigitCarousel],
  templateUrl: './plan-balance-card.html',
  styleUrl: './plan-balance-card.scss',
})
export class PlanBalanceCard {
  @Input() balance = 0;
  @Input() currencyCode: CurrencyType = 'NGN';
  @Input() hidden = false;
  @Input() assetClassLabel = '';

  @Input() performanceChangePercent = 0;
  @Input() performanceAmount = 0;

  @Output() toggleVisibility = new EventEmitter<void>();
  @Output() performanceClick = new EventEmitter<void>();

  readonly currencySymbols = CURRENCY_SYMBOLS;

  private symbol(code: CurrencyType): string {
    return this.currencySymbols[code] ?? `${code} `;
  }

  get formattedPerformanceAmount(): string {
    return `${this.symbol(this.currencyCode)}${this.performanceAmount.toLocaleString('en-US')}`;
  }
}
