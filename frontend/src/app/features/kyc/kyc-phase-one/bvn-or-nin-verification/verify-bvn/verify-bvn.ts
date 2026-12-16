import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { KYC_PHASE_ONE_ROUTES, KYC_ROUTES, ROUTE_PATHS } from '../../../../../core';
import { CustomButton, CustomOtp, MaskPipe } from '../../../../../shared';
import { KycStore } from '../../../shared/store/kyc.store';
import { NextKycStep, VerifyBvnOtpDto } from '../../../shared/models/kyc.api.model';
import { form, required, minLength, submit } from '@angular/forms/signals';

type Reason = 'missing_phone_number';

@Component({
  selector: 'app-verify-bvn',
  imports: [CustomButton, CustomOtp, MaskPipe],
  templateUrl: './verify-bvn.html',
  styleUrl: './verify-bvn.scss',
})
export class VerifyBvn implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(KycStore);

  uiPhoneNumber = '';

  otpField = form<string>(signal(''), (schemaPath) => {
    required(schemaPath);
    minLength(schemaPath, 6);
  });

  ngOnInit(): void {
    const setup = this.setUpContext();
    if (!setup.success) {
      switch (setup.reason) {
        case 'missing_phone_number':
          this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ENTER_BVN}`], {
            relativeTo: this.route,
          });
          break;
      }
    }
  }

  setUpContext(): { success: boolean; reason?: Reason } {
    const phoneNumber = this.store.phoneNumber();
    if (phoneNumber) {
      this.uiPhoneNumber = phoneNumber;
      return { success: true };
    } else {
      return { success: false, reason: 'missing_phone_number' as Reason };
    }
  }

  onOtpChange(otp: string) {
    this.otpField().value.set(otp);
  }

  async onSubmit() {
    await submit(this.otpField, async (f) => {
      const payload: VerifyBvnOtpDto = {
        otp: f().value(),
      };

      await this.store.verifyBvnOtp(payload);
      this.router.navigate(
        [
          `../../${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.INTRO}`,
        ],
        {
          relativeTo: this.route,
        },
      );
    });
  }
}
