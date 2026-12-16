import { Component, inject, OnInit } from '@angular/core';
import { ContentModal, MODAL_CONFIG } from '../../../../../shared';

import { MatIcon } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { RenamePlanModal } from '../rename-plan-modal/rename-plan-modal';
import { LiquidationQuoteModal } from '../liquidation-quote-modal/liquidation-quote-modal';
import { MoreOption } from '../../../shared/models/portfolio.model';

@Component({
  selector: 'app-more-option-modal',
  imports: [ContentModal, MatIcon],
  templateUrl: './more-option-modal.html',
  styleUrl: './more-option-modal.scss',
})
export class MoreOptionModal implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<MoreOptionModal>);
  private readonly dialog = inject(MatDialog);
  private readonly data = inject<{ id: string }>(MAT_DIALOG_DATA);

  options: MoreOption[] = [
    {
      icon: 'edit-pen',
      title: 'Rename plan',
      description: 'Personalize your plan by naming it how you want',
      actionType: 'neutral',
      action: () => this.openRenamePlanModal(),
    },
    {
      icon: 'wallet-minus',
      title: 'Liquidate plan',
      description: 'This is a permanent action and can not be reversed.',
      actionType: 'neutral',
      action: () => this.openLiquidationQuoteModal(),
    },
    {
      icon: 'delete',
      title: 'Delete plan',
      description: 'This is a permanent acton and can not be reversed',
      actionType: 'destructive',
      action: () => {},
    },
  ];

  ngOnInit(): void {}

  onClose() {
    this.dialogRef.close();
  }

  openRenamePlanModal() {
    this.dialog.open(RenamePlanModal, MODAL_CONFIG);
    this.dialogRef.close();
  }

  openLiquidationQuoteModal() {
    this.dialog.open<LiquidationQuoteModal, { id: string }>(LiquidationQuoteModal, {
      ...MODAL_CONFIG,
      data: this.data,
    });
    this.dialogRef.close();
  }
}
