import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { IconService } from '../../../../shared/services';
import { TransactionList, TransactionStatus } from '../../models/transactions.model';
import { CURRENCY_SYMBOLS, CurrencyType } from '../../../../shared';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
})
export class TransactionListComponent {
  private readonly iconService = inject(IconService);
  @Input() transaction!: TransactionList;
  @Input() currencyCode: CurrencyType = 'NGN';
  @Input() hidden = false;
  @Input() headerTitle = '';

  @Output() rowSelected = new EventEmitter<TransactionList>();

  private readonly icons = [
    { name: 'credit-txn-arrow', path: 'assets/icons/credit-txn-arrow.svg' },
    { name: 'debit-txn-arrow', path: 'assets/icons/debit-txn-arrow.svg' },
    { name: 'pending-tnx-arrow', path: 'assets/icons/pending-txn-arrow.svg' },
    { name: 'failed-txn-cross', path: 'assets/icons/failed-txn-cross.svg' },
  ];

  private readonly currencySymbols = CURRENCY_SYMBOLS;

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  get isSuccess(): boolean {
    return this.transaction.status === TransactionStatus.SUCCESS;
  }

  get isFailed(): boolean {
    return this.transaction.status === TransactionStatus.FAILED;
  }

  get isPending(): boolean {
    return this.transaction.status === TransactionStatus.PENDING;
  }

  get hasStatusStyle(): boolean {
    return this.isFailed || this.isPending;
  }

  get iconName(): string {
    if (this.isFailed) return 'failed-txn-cross';
    return this.transaction.direction === 'CREDIT' ? 'credit-txn-arrow' : 'debit-txn-arrow';
  }

  formatAmount(tx: TransactionList): string {
    const symbol = this.currencySymbols[this.currencyCode] ?? `${this.currencyCode} `;
    const sign = tx.direction === 'CREDIT' ? '+' : '-';
    return `${sign}${symbol}${tx.amount.toLocaleString('en-US')}`;
  }
}
