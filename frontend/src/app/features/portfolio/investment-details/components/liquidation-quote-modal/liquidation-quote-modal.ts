import { Component, inject, OnInit } from '@angular/core';
import {
  ContentModal,
  CustomButton,
  CustomCopyButton,
  MoneyPipe,
  MomentPipe,
  ReplacePipe,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../../../shared';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PortfolioStore } from '../../../shared/store/portfolio.store';
import { TitleCasePipe, NgClass } from '@angular/common';
import { ROUTE_PATHS } from '../../../../../core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-liquidation-quote-modal',
  imports: [
    ContentModal,
    CustomButton,
    CustomCopyButton,
    MoneyPipe,
    MomentPipe,
    ReplacePipe,
    TitleCasePipe,
    NgClass,
  ],
  templateUrl: './liquidation-quote-modal.html',
  styleUrl: './liquidation-quote-modal.scss',
})
export class LiquidationQuoteModal implements OnInit {
  readonly dialogRef = inject(MatDialogRef<LiquidationQuoteModal>);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly data = inject<{ id: string }>(MAT_DIALOG_DATA, {
    optional: true,
  });
  readonly store = inject(PortfolioStore);

  async ngOnInit() {
    if (this.data?.id) {
      try {
        await this.store.validateLiquidationQuote({ customerInvestmentId: this.data.id });
      } catch (error) {
        console.error('Failed to get liquidation quote', error);
      }
    }
  }

  onClose() {
    this.dialogRef.close();
  }

  async onProceed() {
    try {
      await this.store.liquidate({ customerInvestmentId: this.data!.id });
      this.openSuccess();
    } catch (error) {
      console.error('Failed to liquidate', error);
    }
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: 'Your plan has been liquidated. Your funds have been moved to your wallet.',
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Go to Wallet',
      outlineBtnText: 'Okay, got it',
    };

    const alertDialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.outlineBtnClick = async () => {
      alertDialogRef.close();
      this.dialogRef.close();

      try {
        await this.store.getInvestmentDetails(this.data!.id);
      } catch (error) {
        console.error('Failed to get investment details', error);
      }
    };

    modalData.solidBtnClick = () => {
      alertDialogRef.close();
      this.dialogRef.close();
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.WALLET.ROOT}`]);
    };
  }
}
