import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomInput } from '../../../../shared';
import { ROUTE_PATHS } from '../../../../core';

@Component({
  selector: 'app-enter-account-number',
  imports: [CustomButton, CustomInput],
  templateUrl: './enter-account-number.html',
  styleUrl: './enter-account-number.scss',
})
export class EnterAccountNumber {
  private readonly router = inject(Router);

  goToCompleteRegistration() {
    this.router.navigate([ROUTE_PATHS.ONBOARDING.EXISTING.COMPLETE_REGISTRATION]);
  }
}
