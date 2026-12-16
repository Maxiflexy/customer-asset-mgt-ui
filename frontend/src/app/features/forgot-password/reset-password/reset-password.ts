import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import {
  PasswordForm,
  CustomButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
  PasswordFormModel,
  definePasswordSchema,
} from '../../../shared';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthStore, ResetPasswordDto, ROUTE_PATHS } from '../../../core';
import { form, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-reset-password',
  imports: [PasswordForm, CustomButton],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);

  private readonly destroy$ = new Subject<void>();

  passwordForm = form(
    signal<PasswordFormModel>({
      password: '',
      confirmPassword: '',
    }),
    definePasswordSchema,
  );

  ngOnInit(): void {
    if (!this.store.verificationCode() && !this.store.email()) {
      this.router.navigate([ROUTE_PATHS.FORGOT_PASSWORD.ROOT]);
      return;
    }
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Password reset successful!',
      subtitle:
        'Your have successfully reset your password. Click below to log in with your new password.',
      img: 'assets/images/alerts/success-lock.png',
      solidBtnText: 'Proceed to Login',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.router.navigate([ROUTE_PATHS.LOGIN.ROOT]);
      });

    modalData.solidBtnClick = () => {
      dialogRef.close();
      this.router.navigate([`${ROUTE_PATHS.LOGIN.ROOT}`]);
    };
  }

  async onSubmit() {
    await submit(this.passwordForm, async (f) => {
      try {
        const payload: ResetPasswordDto = {
          email: this.store.email() as string,
          verificationCode: this.store.verificationCode() as string,
          password: f().value().password,
        };

        await this.store.resetPassword(payload);
        this.openSuccess();
      } catch (error) {
        console.error('Failed to reset password:', error);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
