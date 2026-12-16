import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  ContentModal,
  CustomButton,
  CustomCopyButton,
  MoneyPipe,
  MomentPipe,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../../shared';
import { InitiateFundWalletResponse } from '../../models/wallet.api.model';

@Component({
  selector: 'app-fund-wallet-details-modal',
  imports: [ContentModal, CustomButton, CustomCopyButton, MoneyPipe, MomentPipe],
  templateUrl: './fund-wallet-details-modal.html',
  styleUrl: './fund-wallet-details-modal.scss',
})
export class FundWalletDetailsModal {
  readonly dialogRef = inject(MatDialogRef<FundWalletDetailsModal>);
  private readonly dialog = inject(MatDialog);
  readonly data = inject<{ details: InitiateFundWalletResponse }>(MAT_DIALOG_DATA);

  readonly depositAmount = Number(this.data.details.amount) || 0;
  readonly feeAmount = Number(this.data.details.feeAmount) || 0;
  readonly totalAmount = Number((this.depositAmount + this.feeAmount).toFixed(2));

  get symbol(): string {
    return this.data.details.currency === 'NGN' ? '₦' : '$';
  }

  get hasFee(): boolean {
    return this.feeAmount > 0;
  }

  onClose() {
    this.dialogRef.close();
  }

  onConfirmPayment() {
    this.dialogRef.close();
    this.openSuccess();
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Great!',
      subtitle: 'We’ll notify you when we’ve confirmed your payment',
      img: 'assets/images/alerts/success-check-2.png',
      solidBtnText: 'View wallet',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
    };
  }
}
