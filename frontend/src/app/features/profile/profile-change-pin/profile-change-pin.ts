import { Component, inject, signal } from '@angular/core';
import { CustomButton, CustomOtp, BackButton } from '../../../shared';
import { Router, ActivatedRoute } from '@angular/router';
import { PROFILE_ROUTES } from '../../../core';
import { ProfileStore } from '../shared/store/profile.store';
import { MatError } from '@angular/material/input';
import { form, minLength, required, submit } from '@angular/forms/signals';

interface OldPinModel {
  oldPin: string;
}

@Component({
  selector: 'app-profile-change-pin',
  imports: [CustomButton, CustomOtp, BackButton, MatError],
  templateUrl: './profile-change-pin.html',
  styleUrl: './profile-change-pin.scss',
})
export class ProfileChangePin {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);

  oldPinForm = form(signal<OldPinModel>({ oldPin: '' }), (schemaPath) => {
    required(schemaPath.oldPin, { message: 'This field is required' });
    minLength(schemaPath.oldPin, 4, { message: 'PIN must be 4 digits' });
  });

  onPinChange(pin: string) {
    this.oldPinForm.oldPin().value.set(pin);
  }

  async onSubmit() {
    await submit(this.oldPinForm, async (f) => {
      try {
        await this.store.initiatePinReset();
        this.store.setOldPin(f.oldPin().value());
        this.goToEnterNewPin();
      } catch (error) {
        console.error('Failed to initiate PIN reset:', error);
      }
    });
  }

  goToEnterNewPin() {
    this.router.navigate([`../${PROFILE_ROUTES.ENTER_NEW_PIN}`], { relativeTo: this.route });
  }
}
