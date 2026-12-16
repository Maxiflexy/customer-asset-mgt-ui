import { Component, computed, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TitleCasePipe } from '@angular/common';
import { ContentModal, CustomButton, MoneyPipe, ReplacePipe } from '../../../../../../shared';
import { PortfolioStore } from '../../../../shared/store/portfolio.store';

export interface PurchaseQuoteModalData {
  productId?: string;
  customerInvestmentId?: string;
  investmentAmount: number;
}

@Component({
  selector: 'app-purchase-quote-modal',
  imports: [ContentModal, CustomButton, MoneyPipe, ReplacePipe, TitleCasePipe],
  templateUrl: './purchase-quote-modal.html',
  styleUrl: './purchase-quote-modal.scss',
})
export class PurchaseQuoteModal implements OnInit {
  readonly dialogRef = inject<MatDialogRef<PurchaseQuoteModal, boolean>>(MatDialogRef);
  private readonly data = inject<PurchaseQuoteModalData>(MAT_DIALOG_DATA);
  readonly store = inject(PortfolioStore);

  readonly quote = computed(() => this.store.purchaseQuote());

  async ngOnInit() {
    try {
      await this.store.getPurchaseQuote(this.data);
    } catch (error) {
      console.error('Failed to get purchase quote', error);
    }
  }

  close() {
    this.dialogRef.close(false);
  }

  continueToPurchase() {
    this.dialogRef.close(true);
  }
}
