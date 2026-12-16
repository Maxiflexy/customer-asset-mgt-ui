import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { CURRENCY_SYMBOLS, CurrencyType } from '../../../../shared';

@Component({
  selector: 'app-dashboard-investment-card',
  imports: [MatIconModule, MoneyPipe, LowerCasePipe],
  templateUrl: './dashboard-investment-card.html',
  styleUrl: './dashboard-investment-card.scss',
})
export class DashboardInvestmentCard {
  /** When true, renders the gold "+" "New Investment" quick-action tile */
  @Input() newInvestment = false;
  @Input() name = '';
  @Input() img = '';
  @Input() amount = 0;
  @Input() currencyCode: CurrencyType = 'NGN';
  /** LOW | MEDIUM | HIGH — dot color; empty hides the dot */
  @Input() status = '';
  @Input() hidden = false;

  @Output() cardClick = new EventEmitter<void>();

  readonly currencySymbols = CURRENCY_SYMBOLS;
}
