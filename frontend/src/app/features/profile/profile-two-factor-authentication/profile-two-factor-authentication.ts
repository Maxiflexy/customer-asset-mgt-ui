import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { AUTHENTICATOR_APPS } from '../shared/models/profile.models';
import { MatIcon } from '@angular/material/icon';
import {
  AlertModal,
  BackButton,
  CustomButton,
  CustomInput,
  IAlertModal,
  IconService,
  IIcon,
  MODAL_CONFIG,
} from '../../../shared';
import { SecretCodeField } from './components/secret-code-field/secret-code-field';
import { ProfileStore } from '../shared/store/profile.store';
import { form } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-profile-two-factor-authentication',
  imports: [MatIcon, CustomInput, SecretCodeField, BackButton, CustomButton],
  templateUrl: './profile-two-factor-authentication.html',
  styleUrl: './profile-two-factor-authentication.scss',
})
export class ProfileTwoFactorAuthentication implements OnInit, OnDestroy {
  private readonly iconService = inject(IconService);
  readonly store = inject(ProfileStore);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly authenticatorApps = AUTHENTICATOR_APPS;

  readonly codeField = form(signal(''));

  private readonly destroy$ = new Subject<void>();

  icons: IIcon[] = [
    {
      name: 'password-check',
      path: 'assets/icons/password-check.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  ngOnInit(): void {
    this.store.setup2Fa();
  }

  get qrLoading(): boolean {
    return this.store.fetchingTwoFaSetup();
  }

  get qrDataUri(): string | null {
    return this.store.twoFaSetup()?.qrDataUri ?? null;
  }

  get secretCode(): string {
    return this.store.twoFaSetup()?.secret ?? '';
  }

  retrySetup(): void {
    this.store.setup2Fa();
  }

  get canSubmit(): boolean {
    const code = this.codeField().value()?.trim() ?? '';
    return code.length === 6 && !this.store.loading() && !!this.secretCode;
  }

  async submitVerification(): Promise<void> {
    if (!this.canSubmit) return;

    try {
      await this.store.completeSetup2Fa({
        secret: this.secretCode,
        code: Number(this.codeField().value()),
      });
      this.openSuccess();
    } catch {
      // error handled by store snackbar
    }
  }

  openSuccess(): void {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: '2FA has been enabled on your account.',
      img: 'assets/images/alerts/success-lock.png',
      solidBtnText: 'Okay, got it.',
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
        this.router.navigate(['../'], { relativeTo: this.route });
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
