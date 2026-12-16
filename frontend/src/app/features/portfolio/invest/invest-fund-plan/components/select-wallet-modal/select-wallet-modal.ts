import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ContentModal } from '../../../../../../shared';
import { WalletOption } from '../../../../shared/models/portfolio.model';

@Component({
  selector: 'app-select-wallet-modal',
  imports: [ContentModal],
  templateUrl: './select-wallet-modal.html',
  styleUrl: './select-wallet-modal.scss',
})
export class SelectWalletModal {
  private readonly dialogRef = inject(MatDialogRef<SelectWalletModal>);
  readonly wallets: WalletOption[] = inject(MAT_DIALOG_DATA);

  onClose(): void {
    this.dialogRef.close();
  }

  onSelectWallet(wallet: WalletOption): void {
    this.dialogRef.close(wallet);
  }
}
