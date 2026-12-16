import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomOtp } from '../../../../shared';
import { ROUTE_PATHS } from '../../../../core';

@Component({
  selector: 'app-verify-phone',
  imports: [CustomOtp, CustomButton],
  templateUrl: './verify-phone.html',
  styleUrl: './verify-phone.scss',
})
export class VerifyPhone {
  private readonly router = inject(Router);

  goToCreatePassword() {
    this.router.navigate([ROUTE_PATHS.ONBOARDING.EXISTING.CREATE_PASSWORD]);
  }
}
