import { Component, inject, signal } from '@angular/core';
import {
  BackButton,
  CustomButton,
  CustomInput,
  PasswordForm,
  definePasswordSchema,
} from '../../../shared';
import { ActivatedRoute, Router } from '@angular/router';
import { PROFILE_ROUTES } from '../../../core';
import { ProfileStore } from '../shared/store/profile.store';
import { MatError } from '@angular/material/input';
import { InitiatePasswordResetDto } from '../shared/models/profile.api.model';
import { form, required, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-profile-reset-password',
  imports: [BackButton, CustomButton, CustomInput, PasswordForm, MatError],
  templateUrl: './profile-reset-password.html',
  styleUrl: './profile-reset-password.scss',
})
export class ProfileResetPassword {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);

  resetPasswordForm = form(
    signal({
      oldPassword: '',
      password: '',
      confirmPassword: '',
    }),
    (schemaPath) => {
      required(schemaPath.oldPassword, { message: 'This field is required' });
      definePasswordSchema(schemaPath);
    },
  );

  async onSubmit() {
    await submit(this.resetPasswordForm, async (f) => {
      try {
        const { oldPassword, password } = f().value();

        const payload: InitiatePasswordResetDto = {
          oldPassword,
        };
        await this.store.initiatePasswordReset(payload);
        this.store.setPassword(password);
        this.goToVerifyEmail();
      } catch (error) {
        console.error('Error occurred:', error);
      }
    });
  }

  goToVerifyEmail() {
    this.router.navigate([`../${PROFILE_ROUTES.VERIFY_EMAIL}`], { relativeTo: this.route });
  }
}
