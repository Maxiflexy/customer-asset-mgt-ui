import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CustomButton } from '../../custom-button/custom-button';
import { IAlertModal } from '../../../models';

@Component({
  selector: 'app-alert-modal',
  imports: [CustomButton],
  templateUrl: './alert-modal.html',
  styleUrl: './alert-modal.scss',
})
export class AlertModal {
  public readonly data: IAlertModal = inject(MAT_DIALOG_DATA);
}
