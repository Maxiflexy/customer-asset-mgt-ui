import { Component, inject, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomButton, CustomOtp, SnackBarService } from '../../../../../shared';
import { ONBOARDING_NEW_ROUTES, ROUTE_PATHS, StorageKeys } from '../../../../../core';
import { SessionStorageUtil } from '../../../../../shared/utils/session-storage.util';
import { OnboardingStore } from '../../../shared/store';
import { InitiateOnboardingDto, IVerifyOtpDto } from '../../../shared/models/onboarding.api.model';
import { form, minLength, required, submit } from '@angular/forms/signals';
import { OnboardingService } from '../../../shared/service/onboarding.service';

type Reason = 'missing_reference';
@Component({
  selector: 'app-verify-profile-details',
  imports: [CustomButton, CustomOtp],
  templateUrl: './verify-profile-details.html',
  styleUrl: './verify-profile-details.scss',
})
export class VerifyProfileDetails {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(OnboardingStore);
  private readonly snackbarService = inject(SnackBarService);
  private readonly onboardingService = inject(OnboardingService);

  @ViewChild(CustomOtp) otpComponent?: CustomOtp;

  private readonly context = {
    reference: '',
  };

  otpField = form<string>(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 6);
  });
  maskedEmail = '';

  ngOnInit(): void {
    const setupResult = this.setupContext();
    if (!setupResult.success) {
      this.snackbarService.openSnackBar('Reference number not found. Please try again.', 'error');
      this.router.navigate([`../${ONBOARDING_NEW_ROUTES.INFO_VERIFICATION}`], {
        relativeTo: this.route,
      });
    }

    if (!this.onboardingService.onboardingData()) {
      this.router.navigate([`/${ROUTE_PATHS.ONBOARDING.NEW.ROOT}`]);
    }
  }

  setupContext(): { success: boolean; reason?: Reason } {
    const reference = this.store.reference() || SessionStorageUtil.getItem(StorageKeys.REFERENCE);
    const masked_email =
      this.store.maskedEmail() || SessionStorageUtil.getItem(StorageKeys.MASKED_EMAIL);
    if (reference && masked_email) {
      this.context.reference = reference;
      this.maskedEmail = masked_email;
      return { success: true };
    } else {
      return { success: false, reason: 'missing_reference' satisfies Reason };
    }
  }

  onOtpChange(otp: string) {
    this.otpField().value.set(otp);
  }

  async resendOtp() {
    try {
      const payload = this.onboardingService.onboardingData() as InitiateOnboardingDto;
      await this.store.initiateOnboarding(payload);
      this.otpComponent?.startCountdown();
      this.snackbarService.openSnackBar('OTP sent successfully', 'success');
    } catch (error) {
      console.error('Failed to resend otp:', error);
    }
  }

  async onSubmit() {
    await submit(this.otpField, async (f) => {
      try {
        const payload: IVerifyOtpDto = {
          reference: this.context.reference,
          otp: this.otpField().value(),
        };

        await this.store.verifyOTP(payload, 'email-otp');
        this.router.navigate([ROUTE_PATHS.ONBOARDING.NEW.CREATE_PASSWORD]);
      } catch (error) {
        console.error('Failed to verify otp:', error);
      }
    });
  }
}
