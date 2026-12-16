import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { CURRENCY_SYMBOLS, CurrencyType, ReplacePipe } from '../../../../../shared';
import { InvestmentStatus, InvestmentRow } from '../../models/portfolio.model';

@Component({
  selector: 'app-investment-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReplacePipe],
  templateUrl: './investment-list.component.html',
  styleUrls: ['./investment-list.component.scss'],
})
export class InvestmentListComponent {
  @Input() investment!: InvestmentRow;
  @Input() filter: InvestmentStatus = 'active';
  @Input() currencyCode: CurrencyType = 'NGN';
  /** When true, monetary amounts render as a masked placeholder */
  @Input() hidden = false;
  @Input() btnText = '';

  @Output() seeAll = new EventEmitter<void>();
  @Output() rowSelected = new EventEmitter<InvestmentRow>();
  @Output() btnClick = new EventEmitter();

  private readonly currencySymbols = CURRENCY_SYMBOLS;

  formatAmount(amount: number): string {
    const symbol = this.currencySymbols[this.currencyCode] ?? `${this.currencyCode} `;
    return `${symbol}${amount.toLocaleString('en-US')}`;
  }
}
