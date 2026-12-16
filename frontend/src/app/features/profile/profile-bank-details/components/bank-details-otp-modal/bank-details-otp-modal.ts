import { Component, inject, signal } from '@angular/core';
import { form, required, minLength } from '@angular/forms/signals';
import { MatDialogRef } from '@angular/material/dialog';
import { CustomButton, CustomOtp, ContentModal } from '../../../../../shared';

@Component({
  selector: 'app-bank-details-otp-modal',
  imports: [ContentModal, CustomOtp, CustomButton],
  templateUrl: './bank-details-otp-modal.html',
  styleUrl: './bank-details-otp-modal.scss',
})
export class BankDetailsOtpModal {
  private readonly dialogRef = inject(MatDialogRef<BankDetailsOtpModal>);

  loading = signal(false);

  otpForm = form(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 6);
  });

  onOtpChange(otp: string) {
    this.otpForm().value.set(otp);
  }

  onProceed() {
    this.dialogRef.close({
      verificationCode: this.otpForm().value(),
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}
