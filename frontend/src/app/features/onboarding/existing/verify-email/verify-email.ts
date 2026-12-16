import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomOtp } from '../../../../shared';
import { ROUTE_PATHS } from '../../../../core';

@Component({
  selector: 'app-verify-email',
  imports: [CustomButton, CustomOtp],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private readonly router = inject(Router);

  goToVerifyPhone() {
    this.router.navigate([ROUTE_PATHS.ONBOARDING.EXISTING.VERIFY_PHONE]);
  }
}
