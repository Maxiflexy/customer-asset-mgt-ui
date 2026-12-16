import { Component, inject, OnInit, signal } from '@angular/core';
import { PasswordForm, PasswordFormModel, definePasswordSchema } from '../../../../../shared';
import { CustomButton } from '../../../../../shared/components/custom-button/custom-button';
import { Router, ActivatedRoute } from '@angular/router';
import { ONBOARDING_NEW_ROUTES, ONBOARDING_SHARED_ROUTES, StorageKeys } from '../../../../../core';
import { SessionStorageUtil } from '../../../../../shared/utils/session-storage.util';
import { SnackBarService } from '../../../../../shared';
import { OnboardingStore } from '../../store';
import { form, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-create-password',
  imports: [PasswordForm, CustomButton],
  templateUrl: './create-password.html',
  styleUrl: './create-password.scss',
})
export class CreatePassword implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackbarService = inject(SnackBarService);
  readonly store = inject(OnboardingStore);

  passwordForm = form(
    signal<PasswordFormModel>({
      password: '',
      confirmPassword: '',
    }),
    definePasswordSchema,
  );

  ngOnInit(): void {
    this.checkReferenceOrRedirect();
  }

  checkReferenceOrRedirect() {
    const reference = this.store.reference() || SessionStorageUtil.getItem(StorageKeys.REFERENCE);
    if (!reference) {
      this.snackbarService.openSnackBar('Reference number not found. Please try again.', 'error');
      this.router.navigate([`../${ONBOARDING_NEW_ROUTES.INFO_VERIFICATION}`], {
        relativeTo: this.route,
      });
      return;
    }
  }

  async onSubmit() {
    await submit(this.passwordForm, async (f) => {
      const { password } = f().value();

      this.store.setPassword(password);

      this.router.navigate([`../${ONBOARDING_SHARED_ROUTES.SET_PIN}`], { relativeTo: this.route });
    });
  }
}
