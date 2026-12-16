import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import {
  AlertModal,
  BackButton,
  CustomButton,
  CustomOtp,
  IAlertModal,
  IconService,
  IIcon,
  MODAL_CONFIG,
} from '../../../shared';
import { ActivatedRoute, Router } from '@angular/router';
import { PROFILE_ROUTES } from '../../../core';
import { ProfileStore } from '../shared/store/profile.store';
import { MatDialog } from '@angular/material/dialog';
import { MatError } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import {
  form,
  minLength,
  PathKind,
  required,
  SchemaPathTree,
  submit,
  validate,
} from '@angular/forms/signals';
import { CompletePinResetDto } from '../shared/models/profile.api.model';
import { PinOtpModal } from './components/pin-otp-modal/pin-otp-modal';

interface NewPinModel {
  pin: string;
  confirmPin: string;
}

@Component({
  selector: 'app-profile-enter-new-pin',
  imports: [BackButton, CustomOtp, CustomButton, MatError, MatIcon],
  templateUrl: './profile-enter-new-pin.html',
  styleUrl: './profile-enter-new-pin.scss',
})
export class ProfileEnterNewPin implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly iconService = inject(IconService);
  readonly store = inject(ProfileStore);

  private readonly destroy$ = new Subject<void>();

  private readonly icons: IIcon[] = [{ name: 'mark-sm', path: 'assets/icons/mark-sm.svg' }];

  newPinForm = form(signal<NewPinModel>({ pin: '', confirmPin: '' }), this.defineSchema);

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  ngOnInit(): void {
    if (!this.store.oldPin()) {
      this.router.navigate([`../${PROFILE_ROUTES.CHANGE_PIN}`], { relativeTo: this.route });
    }
  }

  defineSchema(schemaPath: SchemaPathTree<NewPinModel, PathKind.Root>) {
    required(schemaPath.pin, { message: 'This field is required' });
    minLength(schemaPath.pin, 4, { message: 'PIN must be 4 digits' });

    required(schemaPath.confirmPin, { message: 'This field is required' });
    minLength(schemaPath.confirmPin, 4, { message: 'PIN must be 4 digits' });

    validate(schemaPath.confirmPin, ({ value, valueOf }) => {
      if (value() !== valueOf(schemaPath.pin)) {
        return { kind: 'match', message: 'PINs do not match' };
      }
      return null;
    });
  }

  onPinChange(pin: string) {
    this.newPinForm.pin().value.set(pin);
  }

  onConfirmPinChange(pin: string) {
    this.newPinForm.confirmPin().value.set(pin);
  }

  async onSubmit() {
    await submit(this.newPinForm, async (f) => {
      const oldPin = this.store.oldPin();
      if (!oldPin) {
        this.router.navigate([`../${PROFILE_ROUTES.CHANGE_PIN}`], { relativeTo: this.route });
        return;
      }

      const newPin = f.pin().value();

      this.dialog
        .open(PinOtpModal, MODAL_CONFIG)
        .afterClosed()
        .pipe(takeUntil(this.destroy$))
        .subscribe(async (response: { verificationCode: string } | undefined) => {
          if (!response?.verificationCode) return;

          const payload: CompletePinResetDto = {
            verificationCode: response.verificationCode,
            oldPin,
            newPin,
          };

          try {
            await this.store.completePinReset(payload);
            this.openSuccess();
          } catch (error) {
            console.error('Failed to complete PIN reset:', error);
          }
        });
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Successful',
      subtitle: 'You have a new transaction PIN.',
      img: 'assets/images/alerts/success-check.png',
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
