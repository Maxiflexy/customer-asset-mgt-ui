import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomOtp, MaskPipe, SnackBarService } from '../../../shared';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { form, minLength, required } from '@angular/forms/signals';
import { signal } from '@angular/core';

@Component({
  selector: 'app-login-two-fa-recovery-verify-otp',
  imports: [CustomButton, CustomOtp, MaskPipe],
  templateUrl: './login-two-fa-recovery-verify-otp.html',
  styleUrl: './login-two-fa-recovery-verify-otp.scss',
})
export class LoginTwoFaRecoveryVerifyOtp implements OnInit {
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);
  private readonly snackbarService = inject(SnackBarService);

  otpField = form<string>(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 6);
  });

  email = '';

  ngOnInit(): void {
    const recoveryEmail = this.store.recoveryEmail();
    if (!recoveryEmail) {
      this.router.navigate([ROUTE_PATHS.LOGIN.TWO_FA_RECOVERY.ENTER_EMAIL]);
      return;
    }
    this.email = recoveryEmail;
  }

  onOtpChange(otp: string): void {
    this.otpField().value.set(otp);
  }

  async onResend(): Promise<void> {
    try {
      await this.store.initiate2FaReset(this.email);
      this.snackbarService.openSnackBar('Code resent successfully', 'success');
    } catch {
      // error handled by store
    }
  }

  async onSubmit(): Promise<void> {
    if (this.otpField().invalid()) return;

    try {
      await this.store.validate2FaResetCode(this.email, this.otpField().value().trim());
      this.router.navigate([ROUTE_PATHS.LOGIN.TWO_FA_RECOVERY.RESCAN]);
    } catch {
      // error handled by store
    }
  }
}
