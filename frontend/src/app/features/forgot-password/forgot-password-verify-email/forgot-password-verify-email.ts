import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { CustomOtp, CustomButton, SnackBarService } from '../../../shared';
import { Router } from '@angular/router';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { MaskPipe } from '../../../shared';
import { form, minLength, required, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-forgot-password-verify-email',
  imports: [CustomOtp, CustomButton, MaskPipe],
  templateUrl: './forgot-password-verify-email.html',
  styleUrl: './forgot-password-verify-email.scss',
})
export class ForgotPasswordVerifyEmail implements OnInit {
  @ViewChild(CustomOtp) otpComponent?: CustomOtp;
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);
  private readonly snackbarService = inject(SnackBarService);

  otpField = form<string>(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 6);
  });

  email = '';
  showResendTimer = true;

  ngOnInit(): void {
    if (!this.store.email()) {
      this.router.navigate([ROUTE_PATHS.FORGOT_PASSWORD.ROOT]);
      return;
    }
    this.email = this.store.email() as string;
  }

  onOtpChange(otp: string) {
    this.otpField().value.set(otp);
  }

  async onResendOtp() {
    try {
      await this.store.initiatePasswordReset({ email: this.email });
      this.otpComponent?.startCountdown();
      this.snackbarService.openSnackBar('OTP sent successfully', 'success');
    } catch (error) {
      console.error('Error resending OTP:', error);
    }
  }

  onSubmit() {
    if (this.otpField().invalid()) {
      return;
    }

    this.store.setVerificationCode(this.otpField().value());
    this.goToResetPassword();
  }

  goToResetPassword() {
    this.router.navigate([ROUTE_PATHS.FORGOT_PASSWORD.RESET_PASSWORD]);
  }
}
