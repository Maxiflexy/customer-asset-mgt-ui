import { Component, inject } from '@angular/core';
import { CustomOtp, CustomButton } from '../../../shared';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-verify-email',
  imports: [CustomOtp, CustomButton],
  templateUrl: './login-verify-email.html',
  styleUrl: './login-verify-email.scss',
})
export class LoginVerifyEmail {
  private readonly router = inject(Router);

  goToHome() {
    this.router.navigate(['app']);
  }
}
