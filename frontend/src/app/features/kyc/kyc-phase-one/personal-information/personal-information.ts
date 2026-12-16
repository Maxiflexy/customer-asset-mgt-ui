import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KYC_PHASE_ONE_ROUTES } from '../../../../core/constants/routes/kyc.routes.constant';
import { MatIcon } from '@angular/material/icon';
import {
  IconService,
  IIcon,
  CustomButton,
  CustomInput,
  FormValidatorUtil,
} from '../../../../shared';
import { KycStore } from '../../shared/store/kyc.store';
import { MatError } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { TITLES } from '../../shared/models/kyc.model';
import {
  KycProfileResponse,
  UpdatePersonalInformationDto,
} from '../../shared/models/kyc.api.model';
import {
  disabled,
  form,
  PathKind,
  required,
  SchemaPathTree,
  submit,
  FormField,
  validate,
  maxLength,
  pattern,
} from '@angular/forms/signals';

@Component({
  selector: 'app-personal-information',
  imports: [MatIcon, CustomButton, CustomInput, MatError, MatRadioModule, FormField],
  templateUrl: './personal-information.html',
  styleUrl: './personal-information.scss',
})
export class PersonalInformation implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly iconService = inject(IconService);
  readonly store = inject(KycStore);

  icons: IIcon[] = [
    {
      name: 'back-arrow-2',
      path: 'assets/icons/back-arrow-2.svg',
    },
  ];

  readonly genderOption = ['Male', 'Female'];
  readonly titles = TITLES;
  personalInfoForm = form(
    signal<UpdatePersonalInformationDto>({
      title: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      gender: '',
      politicallyExposed: null,
      politicalExposureDetails: '',
    }),
    this.defineSchema,
  );

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    try {
      const data = await this.store.getKycProfile();
      this.populateForm(data as KycProfileResponse);
    } catch (error) {
      console.error('Failed to get KYC profile:', error);
    }
  }

  defineSchema(schemaPath: SchemaPathTree<UpdatePersonalInformationDto, PathKind.Root>) {
    required(schemaPath.title, { message: 'Title is required' });
    required(schemaPath.gender, { message: 'This field is required' });
    validate(schemaPath.politicallyExposed, ({ value }) =>
      value() === null ? { kind: 'required', message: 'This field is required' } : null,
    );
    required(schemaPath.politicalExposureDetails, {
      when: ({ valueOf }) => !!valueOf(schemaPath.politicallyExposed),
      message: 'This field is required',
    });

    required(schemaPath.firstName, { message: 'First name is required' });
    required(schemaPath.lastName, { message: 'Last name is required' });
    required(schemaPath.email, { message: 'Email is required' });
    pattern(schemaPath.email, FormValidatorUtil.EMAIL_REGEX, {
      message: 'Please enter a valid email',
    });
    required(schemaPath.phoneNumber, { message: 'Phone number is required' });
    maxLength(schemaPath.phoneNumber, 11, {
      message: 'Phone number must be at most 11 digits',
    });
    pattern(schemaPath.phoneNumber, FormValidatorUtil.PHONE_REGEX, {
      message: 'Please enter a valid phone number',
    });

    // disabled(schemaPath.firstName);
    // disabled(schemaPath.lastName);
    // disabled(schemaPath.phoneNumber);
    // disabled(schemaPath.email);
  }

  populateForm(data: KycProfileResponse) {
    this.personalInfoForm().value.update((current) => ({
      ...current,
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      email: data.email,
    }));
  }

  async onSubmit() {
    await submit(this.personalInfoForm, async (f) => {
      try {
        const payload: UpdatePersonalInformationDto = f().value();
        await this.store.updateProfileInformation(payload);
        this.goToEmploymentStep();
      } catch (error) {
        console.error('Failed to update profile information:', error);
      }
    });
  }

  goToEmploymentStep() {
    this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.ID_AND_BANK_INFORMATION}`], {
      relativeTo: this.route,
    });
  }
}
