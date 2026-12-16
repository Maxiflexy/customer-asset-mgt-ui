import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  CustomButton,
  CustomOtp,
  BackButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../shared';
import { MatDialog } from '@angular/material/dialog';
import { ProfileStore } from '../shared/store/profile.store';
import { PROFILE_ROUTES } from '../../../core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, Validators } from '@angular/forms';
import { CompletePasswordResetDto } from '../shared/models/profile.api.model';
import { Subject, takeUntil } from 'rxjs';

type Reason = 'missing_password';

@Component({
  selector: 'app-profile-verify-email-otp',
  imports: [CustomButton, CustomOtp, BackButton],
  templateUrl: './profile-verify-email-otp.html',
  styleUrl: './profile-verify-email-otp.scss',
})
export class ProfileVerifyEmailOtp implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);

  private readonly context = {
    password: '',
  };

  otpControl!: FormControl;
  maskedEmail = '';
  destroy$ = new Subject<void>();

  ngOnInit(): void {
    const setupResult = this.setupContext();
    if (setupResult.success) {
      this.initOtpControl();
    } else {
      this.router.navigate([`../${PROFILE_ROUTES.RESET_PASSWORD}`], {
        relativeTo: this.route,
      });
    }
  }

  initOtpControl() {
    this.otpControl = new FormControl<string>('', [Validators.required, Validators.minLength(6)]);
  }

  setupContext(): { success: boolean; reason?: Reason } {
    const password = this.store.password();
    if (password) {
      this.context.password = password;
      return { success: true };
    } else {
      return { success: false, reason: 'missing_password' satisfies Reason };
    }
  }

  onOtpChange(otp: string) {
    this.otpControl.setValue(otp);
  }

  async onSubmit() {
    try {
      if (this.otpControl.invalid) {
        return;
      }

      const payload: CompletePasswordResetDto = {
        newPassword: this.context.password,
        verificationCode: this.otpControl.value,
      };

      await this.store.completePasswordReset(payload);
      this.openSuccess();
    } catch (error) {
      console.error('Failed to verify otp:', error);
    }
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: 'Your password has been reset.',
      img: 'assets/images/alerts/success-lock.png',
      solidBtnText: 'Okay, got it.',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
    };

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.goToHome();
      });
  }

  goToHome() {
    this.router.navigate([`../`], { relativeTo: this.route });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
