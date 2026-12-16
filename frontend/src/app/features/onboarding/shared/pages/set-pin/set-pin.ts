import { Component, inject, OnInit, signal } from '@angular/core';
import { CustomOtp } from '../../../../../shared/components/custom-otp/custom-otp';
import { CustomButton } from '../../../../../shared/components/custom-button/custom-button';
import { Router, ActivatedRoute } from '@angular/router';
import { ONBOARDING_NEW_ROUTES, ROUTE_PATHS, StorageKeys } from '../../../../../core';
import { SessionStorageUtil } from '../../../../../shared/utils/session-storage.util';
import { FormBuilder } from '@angular/forms';
import { OnboardingStore } from '../../store';
import {
  AlertModal,
  FingerPrintService,
  IAlertModal,
  MODAL_CONFIG,
  SnackBarService,
} from '../../../../../shared';
import { MatError } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { CompleteOnboardingDto } from '../../models/onboarding.api.model';
import { firstValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import {
  form,
  minLength,
  PathKind,
  required,
  SchemaPathTree,
  submit,
  validate,
} from '@angular/forms/signals';
import { OnboardingService } from '../../service/onboarding.service';

interface SetPinModel {
  pin: string;
  confirmPin: string;
}

@Component({
  selector: 'app-set-pin',
  imports: [CustomOtp, CustomButton, MatError, MatIcon],
  templateUrl: './set-pin.html',
  styleUrl: './set-pin.scss',
})
export class SetPin implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackbarService = inject(SnackBarService);
  private readonly fb = inject(FormBuilder);
  private readonly fingerPrintService = inject(FingerPrintService);
  private readonly dialog = inject(MatDialog);
  readonly store = inject(OnboardingStore);
  private readonly onboardingService = inject(OnboardingService);

  private readonly REQUEST_PAYLOAD: CompleteOnboardingDto = {
    password: '',
    deviceId: '',
    deviceName: '',
    deviceType: 'WEB',
    pin: '',
    reference: '',
  };

  setPinForm = form(
    signal<SetPinModel>({
      pin: '',
      confirmPin: '',
    }),
    this.defineSchemaPath,
  );

  defineSchemaPath(schemaPath: SchemaPathTree<SetPinModel, PathKind.Root>) {
    required(schemaPath.pin, { message: 'This field is required' });
    minLength(schemaPath.pin, 4);
    required(schemaPath.confirmPin, { message: 'This field is required' });
    minLength(schemaPath.confirmPin, 4);
    validate(schemaPath.confirmPin, ({ value, valueOf }) => {
      if (value() !== valueOf(schemaPath.pin)) {
        return { kind: 'match', message: 'PINs do not match' };
      }
      return null;
    });
  }

  ngOnInit(): void {
    const reference = this.store.reference() || SessionStorageUtil.getItem(StorageKeys.REFERENCE);
    const password = this.store.password();

    if (!reference) {
      this.snackbarService.openSnackBar('Reference number not found. Please try again.', 'error');
      this.router.navigate([`../${ONBOARDING_NEW_ROUTES.INFO_VERIFICATION}`], {
        relativeTo: this.route,
      });
      return;
    }

    if (!password) {
      this.router.navigate([ROUTE_PATHS.ONBOARDING.NEW.CREATE_PASSWORD]);
      return;
    }

    this.REQUEST_PAYLOAD.reference = reference;
    this.REQUEST_PAYLOAD.password = password;
  }

  onPinChange(pin: string) {
    this.setPinForm.pin().value.set(pin);
  }

  onConfirmPinChange(pin: string) {
    this.setPinForm.confirmPin().value.set(pin);
  }

  async onSubmit() {
    await submit(this.setPinForm, async (f) => {
      try {
        const deviceId = await firstValueFrom(this.fingerPrintService.getDeviceId());
        const deviceName = this.fingerPrintService.getDeviceName();

        this.REQUEST_PAYLOAD.deviceId = deviceId;
        this.REQUEST_PAYLOAD.deviceName = deviceName;
        this.REQUEST_PAYLOAD.pin = f.pin().value();

        await this.store.completeOnboarding(this.REQUEST_PAYLOAD);
        this.openSuccess();
        this.onboardingService.onboardingData.set(null);
      } catch (error) {
        console.error('Failed to complete onboarding:', error);
      }
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Success!',
      subtitle:
        'Your account has been successfully created. Click the button below to proceed to login.',
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Go to Login',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
      this.router.navigate([`${ROUTE_PATHS.LOGIN.ROOT}`]);
    };
  }
}
