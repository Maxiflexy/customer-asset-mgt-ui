import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomButton, CustomInput, FormValidatorUtil } from '../../../../../shared';
import { ROUTE_PATHS } from '../../../../../core';
import { OnboardingStore } from '../../../shared/store';
import { MatError } from '@angular/material/input';
import { InitiateOnboardingDto } from '../../../shared/models/onboarding.api.model';
import {
  form,
  minLength,
  PathKind,
  pattern,
  required,
  SchemaPathTree,
  FormField,
  submit,
  maxLength,
} from '@angular/forms/signals';
import { OnboardingService } from '../../../shared/service/onboarding.service';
@Component({
  selector: 'app-enter-profile-details',
  imports: [CustomInput, CustomButton, MatIcon, MatError, FormField],
  templateUrl: './enter-profile-details.html',
  styleUrl: './enter-profile-details.scss',
})
export class EnterProfileDetails implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly onboardingService = inject(OnboardingService);

  readonly store = inject(OnboardingStore);

  private readonly _formValue = signal<InitiateOnboardingDto>({
    email: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    referralCode: this.route.snapshot.queryParamMap.get('referralCode') ?? '',
  });

  profileForm = form(this._formValue, this.defineSchema);

  defineSchema(schemaPath: SchemaPathTree<InitiateOnboardingDto, PathKind.Root>) {
    required(schemaPath.email, { message: 'Email is required' });
    pattern(schemaPath.email, FormValidatorUtil.EMAIL_REGEX, {
      message: 'Please enter a valid email address',
    });
    required(schemaPath.firstName, { message: 'First name is required' });
    required(schemaPath.lastName, { message: 'Last name is required' });
    required(schemaPath.phoneNumber, { message: 'Phone number is required' });
    maxLength(schemaPath.phoneNumber, 11);
    pattern(schemaPath.phoneNumber, FormValidatorUtil.PHONE_REGEX, {
      message: 'Please enter a valid phone number',
    });
  }

  ngOnInit(): void {
    if (this.onboardingService.onboardingData()) {
      this._formValue.set(this.onboardingService.onboardingData()!);
    }
  }

  async onSubmit() {
    await submit(this.profileForm, async (f) => {
      try {
        const payload = f().value() as InitiateOnboardingDto;
        await this.store.initiateOnboarding(payload);
        this.router.navigate([ROUTE_PATHS.ONBOARDING.NEW.INFO_VERIFICATION.VERIFY_PROFILE_DETAILS]);
      } catch (error) {
        console.error('Failed to initiate onboarding:', error);
      }
      return undefined; // no field-level server errors to report
    });
  }
}
