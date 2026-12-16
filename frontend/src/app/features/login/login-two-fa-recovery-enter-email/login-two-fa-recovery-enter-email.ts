import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomInput } from '../../../shared';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { form, pattern, required, submit } from '@angular/forms/signals';
import { MatError } from '@angular/material/input';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-two-fa-recovery-enter-email',
  imports: [CustomButton, CustomInput, MatError, RouterLink],
  templateUrl: './login-two-fa-recovery-enter-email.html',
  styleUrl: './login-two-fa-recovery-enter-email.scss',
})
export class LoginTwoFaRecoveryEnterEmail {
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);

  readonly loginRoute = `/${ROUTE_PATHS.LOGIN.ROOT}`;

  emailField = form(signal(''), (schemaPath) => {
    required(schemaPath, { message: 'Email is required' });
    pattern(schemaPath, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, {
      message: 'Please enter a valid email address',
    });
  });

  async onSubmit(): Promise<void> {
    await submit(this.emailField, async (f) => {
      try {
        await this.store.initiate2FaReset(f().value());
        this.router.navigate([ROUTE_PATHS.LOGIN.TWO_FA_RECOVERY.VERIFY_OTP]);
      } catch {
        // error handled by store
      }
    });
  }
}
