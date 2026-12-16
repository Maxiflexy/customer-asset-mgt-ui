import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertModal,
  CustomButton,
  CustomInput,
  IAlertModal,
  IconService,
  IIcon,
  MODAL_CONFIG,
} from '../../../shared';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { form } from '@angular/forms/signals';
import { MatIcon } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { SecretCodeField } from '../../profile/profile-two-factor-authentication/components/secret-code-field/secret-code-field';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-login-two-fa-recovery-rescan',
  imports: [CustomButton, CustomInput, MatIcon, SecretCodeField],
  templateUrl: './login-two-fa-recovery-rescan.html',
  styleUrl: './login-two-fa-recovery-rescan.scss',
})
export class LoginTwoFaRecoveryRescan implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);
  private readonly dialog = inject(MatDialog);
  private readonly iconService = inject(IconService);

  readonly codeField = form(signal(''));
  private readonly destroy$ = new Subject<void>();

  readonly icons: IIcon[] = [
    { name: 'password-check', path: 'assets/icons/password-check.svg' },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  ngOnInit(): void {
    if (
      !this.store.recoverySecret() ||
      !this.store.recoveryEmail() ||
      !this.store.recoveryCode()
    ) {
      this.router.navigate([ROUTE_PATHS.LOGIN.TWO_FA_RECOVERY.ENTER_EMAIL]);
    }
  }

  get qrDataUri(): string | null {
    return this.store.recoverySecret()?.qrDataUri ?? null;
  }

  get secretCode(): string {
    return this.store.recoverySecret()?.secret ?? '';
  }

  get canSubmit(): boolean {
    const code = this.codeField().value()?.trim() ?? '';
    return code.length === 6 && !this.store.loading() && !!this.secretCode;
  }

  async onSubmit(): Promise<void> {
    if (!this.canSubmit) return;

    try {
      await this.store.complete2FaReset({
        email: this.store.recoveryEmail()!,
        verificationCode: this.store.recoveryCode()!,
        secret: this.secretCode,
        code: Number(this.codeField().value()),
      });
      this.openSuccess();
    } catch {
      // error handled by store
    }
  }

  openSuccess(): void {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: 'Your authenticator has been reset. You can now sign in with your new code.',
      img: 'assets/images/alerts/success-lock.png',
      solidBtnText: 'Sign in',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => dialogRef.close();

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.router.navigate([ROUTE_PATHS.LOGIN.ROOT]);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
