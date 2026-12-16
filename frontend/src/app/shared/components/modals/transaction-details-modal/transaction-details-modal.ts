import { Component, computed, inject, OnInit } from '@angular/core';
import {
  ContentModal,
  CustomButton,
  DownloadStatementModal,
  IDownloadStatementModalData,
  IShareReceiptModalData,
  MODAL_CONFIG,
  MoneyPipe,
  MomentPipe,
  ReplacePipe,
  ShareReceiptModal,
} from '../../..';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CustomCopyButton } from '../../custom-copy-button/custom-copy-button';
import { TransactionStore } from '../../../../features/wallet/store/transaction.store';
import { PortfolioStore } from '../../../../features/portfolio/shared/store/portfolio.store';
import { NgClass, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-transaction-details-modal',
  imports: [
    ContentModal,
    CustomButton,
    CustomCopyButton,
    MoneyPipe,
    TitleCasePipe,
    NgClass,
    MomentPipe,
    ReplacePipe,
  ],
  templateUrl: './transaction-details-modal.html',
  styleUrl: './transaction-details-modal.scss',
})
export class TransactionDetailsModal implements OnInit {
  readonly dialogRef = inject(MatDialogRef<TransactionDetailsModal>);
  private readonly data = inject<{ id: string }>(MAT_DIALOG_DATA);
  private readonly dialog = inject(MatDialog);
  readonly store = inject(TransactionStore);
  readonly portfolioStore = inject(PortfolioStore);

  /** The download is only available for successful transactions linked to an investment. */
  readonly canDownload = computed(() => {
    const transaction = this.store.transaction();
    return transaction?.transactionStatus === 'SUCCESS' && !!transaction.customerInvestmentId;
  });

  async ngOnInit() {
    try {
      await this.store.getTransactionDetails(this.data.id);
    } catch (error) {
      console.error('Failed to get transaction details', error);
    }
  }

  downloadStatement() {
    const transaction = this.store.transaction();
    if (transaction?.transactionStatus !== 'SUCCESS' || !transaction.customerInvestmentId) return;

    const customerInvestmentId = transaction.customerInvestmentId;
    this.dialog.open<DownloadStatementModal, IDownloadStatementModalData>(DownloadStatementModal, {
      ...MODAL_CONFIG,
      data: {
        title: 'Download Statement',
        onDownload: async ({ startDate, endDate }) => {
          await this.portfolioStore.downloadStatement(customerInvestmentId, { startDate, endDate });
        },
      },
    });
  }

  shareReceipt() {
    const transaction = this.store.transaction();
    if (!transaction) return;

    this.dialog.open<ShareReceiptModal, IShareReceiptModalData>(ShareReceiptModal, {
      ...MODAL_CONFIG,
      data: { transaction },
    });
  }

  close() {
    this.dialogRef.close();
  }
}
