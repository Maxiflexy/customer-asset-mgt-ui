import { Component, inject, signal } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FundWalletModalView, FundWalletOption } from '../../models/wallet.model';
import {
  ContentModal,
  IconService,
  IIcon,
  CustomCopyButton,
  CustomButton,
  MODAL_CONFIG,
  CustomInput,
} from '../../../../shared';
import { MatIcon } from '@angular/material/icon';
import { WalletStore } from '../../store/wallet.store';
import { form, required, submit } from '@angular/forms/signals';
import { InitiateFundWalletDto, InitiateFundWalletResponse } from '../../models/wallet.api.model';
import { FundWalletDetailsModal } from '../fund-wallet-details-modal/fund-wallet-details-modal';

@Component({
  selector: 'app-fund-wallet-modal',
  imports: [ContentModal, MatIcon, CustomButton, CustomInput],
  templateUrl: './fund-wallet-modal.html',
  styleUrl: './fund-wallet-modal.scss',
})
export class FundWalletModal {
  private readonly dialogRef = inject(MatDialogRef<FundWalletModal>);
  private readonly iconService = inject(IconService);
  private readonly dialog = inject(MatDialog);
  readonly store = inject(WalletStore);

  view = signal<FundWalletModalView>('options');
  amountField = form(signal<number | null>(null), (schema) => {
    required(schema, { message: 'Please enter an amount' });
  });

  options: FundWalletOption[] = [
    {
      label: 'Bank Transfer',
      icon: 'bank',
      action: () => {
        this.view.set('enter-amount');
      },
    },
    {
      label: 'Debit Card',
      icon: 'card-pos',
      disable: true,
      action: () => {},
    },
    {
      label: 'Direct Debit',
      icon: 'wallet',
      disable: true,
      action: () => {},
    },
  ];

  icons: IIcon[] = [
    {
      name: 'card-pos',
      path: 'assets/icons/card-pos.svg',
    },
    {
      name: 'wallet',
      path: 'assets/icons/wallet.svg',
    },
    {
      name: 'bank',
      path: 'assets/icons/bank.svg',
    },
    {
      name: 'front-arrow-2',
      path: 'assets/icons/front-arrow-2.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  goTo(view: FundWalletModalView) {
    this.view.set(view);
  }

  back() {
    this.view.set('options');
  }

  onClose() {
    this.dialogRef.close();
  }

  async onProceed() {
    submit(this.amountField, async (f) => {
      try {
        const customerWalletId = this.store.wallet()?.customerWalletId as string;

        if (!customerWalletId) {
          throw new Error('Customer wallet not found');
        }

        const amount = f().value() as number;
        const payload: InitiateFundWalletDto = {
          amount,
          transactionChannel: 'BANK_TRANSFER',
          customerWalletId: customerWalletId,
        };
        const response = await this.store.initiateWalletFunding(payload);

        this.onClose();
        this.showWalletFundingDetails(response.data as InitiateFundWalletResponse);
      } catch (error) {
        console.error(error);
      }
    });
  }

  showWalletFundingDetails(data: InitiateFundWalletResponse) {
    this.dialog.open<FundWalletDetailsModal, { details: InitiateFundWalletResponse }>(
      FundWalletDetailsModal,
      {
        data: { details: data },
        ...MODAL_CONFIG,
      },
    );
  }
}
