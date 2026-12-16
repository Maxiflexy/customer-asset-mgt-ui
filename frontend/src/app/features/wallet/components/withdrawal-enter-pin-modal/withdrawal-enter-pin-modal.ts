import { Component, inject, signal } from '@angular/core';
import {
  ContentModal,
  CustomOtp,
  CustomButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../../shared';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { form, required, minLength, submit } from '@angular/forms/signals';
import { WithdrawFundDto } from '../../models/wallet.api.model';
import { WalletStore } from '../../store/wallet.store';

@Component({
  selector: 'app-withdrawal-enter-pin-modal',
  imports: [ContentModal, CustomOtp, CustomButton],
  templateUrl: './withdrawal-enter-pin-modal.html',
  styleUrl: './withdrawal-enter-pin-modal.scss',
})
export class WithdrawalEnterPinModal {
  private readonly dialogRef = inject(MatDialogRef<WithdrawalEnterPinModal>);
  private readonly amount = inject<number>(MAT_DIALOG_DATA);
  private readonly dialog = inject(MatDialog);
  readonly store = inject(WalletStore);

  pinForm = form(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 4);
  });

  onOtpChange(otp: string) {
    this.pinForm().value.set(otp);
  }

  onClose() {
    this.dialogRef.close();
  }

  async onSubmit() {
    await submit(this.pinForm, async (f) => {
      const payload: WithdrawFundDto = {
        customerWalletId: this.store.wallet()?.customerWalletId || '',
        amount: this.amount,
        narration: '',
        transactionChannel: 'BANK_TRANSFER',
        authenticationType: 'PIN',
        authenticationKey: f().value(),
      };
      await this.store.withdrawFunds(payload);
      this.onClose();
      this.openSuccess();

      await this.store.getWallets();
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Great!',
      subtitle: `Withdrawal request has been initiated. You'll receive a notification when your withdrawal has been processed.`,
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
