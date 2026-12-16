import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { CustomButton, CustomInput } from '../../../../shared';
import { ROUTE_PATHS } from '../../../../core';

@Component({
  selector: 'app-complete-reg',
  imports: [CustomInput, MatIcon, CustomButton],
  templateUrl: './complete-reg.html',
  styleUrl: './complete-reg.scss',
})
export class CompleteReg {
  private readonly router = inject(Router);

  goToVerifyEmail() {
    this.router.navigate([ROUTE_PATHS.ONBOARDING.EXISTING.VERIFY_EMAIL]);
  }
}
