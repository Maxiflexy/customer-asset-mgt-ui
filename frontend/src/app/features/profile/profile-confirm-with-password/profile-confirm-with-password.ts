import { Component, inject } from '@angular/core';
import {
  CustomButton,
  CustomInput,
  BackButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../shared';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-profile-confirm-with-password',
  imports: [CustomButton, CustomInput, BackButton],
  templateUrl: './profile-confirm-with-password.html',
  styleUrl: './profile-confirm-with-password.scss',
})
export class ProfileConfirmWithPassword {
  private readonly dialog = inject(MatDialog);

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: 'You have a new transaction PIN.',
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Okay, got it.',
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
