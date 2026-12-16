import { Component, inject, OnDestroy, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  ContentModal,
  CustomOtp,
  CustomButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../../../../shared';
import { form, minLength, required, submit } from '@angular/forms/signals';
import { PurchaseProductDto } from '../../../../shared/models/portfolio.api.model';
import { PortfolioStore } from '../../../../shared/store/portfolio.store';
import { Subject, takeUntil } from 'rxjs';
import { ROUTE_PATHS } from '../../../../../../core';
import { Router } from '@angular/router';
import { WalletStore } from '../../../../../wallet/store/wallet.store';
import { PRODUCT_PURCHASE_STORAGE_KEYS } from '../../../../shared/models/portfolio.model';

export interface InvestPinDialogData {
  isTopUp: boolean;
  purchasePayload?: PurchaseProductDto;
  topUpAmount?: number;
  customerInvestmentId?: string;
}

@Component({
  selector: 'app-enter-otp-and-pin-modal',
  imports: [ContentModal, CustomOtp, CustomButton],
  templateUrl: './invest-enter-pin-modal.html',
  styleUrl: './invest-enter-pin-modal.scss',
})
export class InvestEnterPinModal implements OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<InvestEnterPinModal>);
  private readonly data = inject<InvestPinDialogData>(MAT_DIALOG_DATA);
  readonly portfolioStore = inject(PortfolioStore);
  readonly walletStore = inject(WalletStore);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  loading = signal(false);

  pinForm = form(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 4);
  });

  onPinChange(pin: string) {
    this.pinForm().value.set(pin);
  }

  async confirm() {
    submit(this.pinForm, async (f) => {
      const authentication = {
        authenticationType: 'PIN',
        authenticationKey: f().value(),
      };

      try {
        if (this.data.isTopUp) {
          if (!this.data.topUpAmount || !this.data.customerInvestmentId) return;

          await this.portfolioStore.topUpInvestment({
            topUpAmount: this.data.topUpAmount,
            customerInvestmentId: this.data.customerInvestmentId,
            ...authentication,
          });
        } else {
          if (!this.data.purchasePayload) return;

          await this.portfolioStore.purchaseProduct({
            ...this.data.purchasePayload,
            ...authentication,
          });
        }

        this.clearStorage();
        this.openSuccess();
      } catch (error) {
        console.error(error);
      }
    });
  }

  clearStorage() {
    Object.values(PRODUCT_PURCHASE_STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
  }

  openSuccess() {
    const subtitle = this.data.isTopUp
      ? 'You have topped up your plan. That’s a big energy move 🎉'
      : 'Your investment has a been created. You’re making boss moves 🎉';

    const modalData: IAlertModal = {
      title: 'Successful!',
      subtitle,
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Okay, got it',
    };

    const destination = this.data.isTopUp
      ? `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.MY_INVESTMENTS}/${this.data.customerInvestmentId}`
      : `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.OVERVIEW}`;

    const alertDialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    alertDialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.dialogRef.close();
        this.router.navigate([destination]);
      });

    modalData.solidBtnClick = () => {
      alertDialogRef.close();
    };
  }

  onClose() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
