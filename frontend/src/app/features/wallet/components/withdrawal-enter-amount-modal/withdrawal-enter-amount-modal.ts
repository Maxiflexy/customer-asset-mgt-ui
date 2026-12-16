import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  ContentModal,
  CustomButton,
  CustomInput,
  MODAL_CONFIG,
  SmSpinner,
} from '../../../../shared';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { WalletStore } from '../../store/wallet.store';
import { ProfileStore } from '../../../profile/shared/store/profile.store';
import { MatIcon } from '@angular/material/icon';
import { form, required } from '@angular/forms/signals';
import { MatError } from '@angular/material/input';
import { Router } from '@angular/router';
import { ROUTE_PATHS } from '../../../../core';
import { WithdrawalEnterPinModal } from '../withdrawal-enter-pin-modal/withdrawal-enter-pin-modal';

@Component({
  selector: 'app-withdrawal-enter-amount-modal',
  imports: [ContentModal, CustomButton, CustomInput, MatIcon, MatError, SmSpinner],
  templateUrl: './withdrawal-enter-amount-modal.html',
  styleUrl: './withdrawal-enter-amount-modal.scss',
})
export class WithdrawalEnterAmountModal implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<WithdrawalEnterAmountModal>);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  readonly profileStore = inject(ProfileStore);
  readonly store = inject(WalletStore);

  amountField = form(signal<number | null>(null), (schemaPath) => {
    required(schemaPath);
  });

  readonly insufficientBalance = computed(() => {
    return (this.amountField().value() ?? 0) > (this.store.wallet()?.accountBalance ?? 0);
  });

  readonly hasBankInfo = computed(() => Boolean(this.profileStore.bankInfo()));
  readonly isCheckingBankInfo = computed(() => this.profileStore.fetchingBankInformation());

  async ngOnInit(): Promise<void> {
    await this.getBankInfo();
  }

  async getBankInfo() {
    try {
      await this.profileStore.getBankInformation();
    } catch (error) {
      console.error('Error fetching bank info', error);
    }
  }

  onClose() {
    this.dialogRef.close();
  }

  goToBankDetails() {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PROFILE.BANK_DETAILS.ENTER}`]);
    this.onClose();
  }

  onSubmit() {
    this.dialog.open<WithdrawalEnterPinModal, number>(WithdrawalEnterPinModal, {
      ...MODAL_CONFIG,
      data: this.amountField().value(),
    });
    this.onClose();
  }
}
