import { Component, inject, signal } from '@angular/core';
import { CustomInput, CustomButton } from '../../../shared';
import { Router } from '@angular/router';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { MatIcon } from '@angular/material/icon';
import { MatError } from '@angular/material/input';
import { form, pattern, required, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-enter-email',
  imports: [CustomInput, CustomButton, MatIcon, MatError],
  templateUrl: './enter-email.html',
  styleUrl: './enter-email.scss',
})
export class EnterEmail {
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);

  emailForm = form(signal(''), (schemaPath) => {
    required(schemaPath, { message: 'Email is required' });
    pattern(schemaPath, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, {
      message: 'Please enter a valid email address',
    });
  });

  async onSubmit() {
    await submit(this.emailForm, async (f) => {
      try {
        const email = f().value();

        await this.store.initiatePasswordReset({ email });

        this.goToVerifyOtp();
      } catch (error) {
        console.error('Failed to initiate password reset:', error);
      }
    });
  }

  goToVerifyOtp() {
    this.router.navigate([ROUTE_PATHS.FORGOT_PASSWORD.VERIFY_OTP]);
  }
}
