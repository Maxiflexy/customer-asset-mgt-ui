import { Component, inject, signal } from '@angular/core';
import { CustomButton, CustomInput } from '../../../shared';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthStore, LoginDto, ROUTE_PATHS } from '../../../core';
import { MatError } from '@angular/material/input';
import { form, required, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-login-form',
  imports: [CustomButton, CustomInput, RouterLink, MatError],
  templateUrl: './login-form.html',
  styleUrl: './login-form.scss',
})
export class LoginForm {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly onboardingRoute = `../${ROUTE_PATHS.ONBOARDING.ROOT}`;
  readonly forgotPasswordRoute = `../${ROUTE_PATHS.FORGOT_PASSWORD.ROOT}`;

  readonly store = inject(AuthStore);

  loginForm = form(
    signal<LoginDto>({
      username: '',
      password: '',
    }),
    (schemaPath) => {
      required(schemaPath.username, { message: 'Username is required' });
      required(schemaPath.password, { message: 'Password is required' });
    },
  );

  async onSubmit() {
    await submit(this.loginForm, async (f) => {
      try {
        const data = await this.store.login(f().value());
        if (data?.twoFaRequired) {
          this.router.navigate([ROUTE_PATHS.LOGIN.TWO_FA_VERIFY]);
          return;
        }

        const returnUrl = this.getSafeReturnUrl();
        this.router.navigateByUrl(returnUrl);
      } catch (error) {
        console.error('Failed to login:', error);
      }
    });
  }

  private getSafeReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : `/${ROUTE_PATHS.ROOT}`;
  }

  goToVerifyEmail() {
    this.router.navigate([ROUTE_PATHS.LOGIN.VERIFY_EMAIL]);
  }
}
