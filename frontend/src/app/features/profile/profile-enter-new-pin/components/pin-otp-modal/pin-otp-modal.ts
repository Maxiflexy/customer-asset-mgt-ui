import { Component, inject, signal } from '@angular/core';
import { form, minLength, required } from '@angular/forms/signals';
import { MatDialogRef } from '@angular/material/dialog';
import { ContentModal, CustomButton, CustomOtp } from '../../../../../shared';

@Component({
  selector: 'app-pin-otp-modal',
  imports: [ContentModal, CustomOtp, CustomButton],
  templateUrl: './pin-otp-modal.html',
  styleUrl: './pin-otp-modal.scss',
})
export class PinOtpModal {
  private readonly dialogRef = inject(MatDialogRef<PinOtpModal>);

  otpForm = form(signal(''), (schemaPath) => {
    required(schemaPath, { message: 'This field is required' });
    minLength(schemaPath, 6, { message: 'Code must be 6 digits' });
  });

  onOtpChange(otp: string) {
    this.otpForm().value.set(otp);
  }

  onProceed() {
    if (this.otpForm().invalid()) return;

    this.dialogRef.close({
      verificationCode: this.otpForm().value(),
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}
