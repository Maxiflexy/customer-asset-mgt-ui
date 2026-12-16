import { Component, inject, signal } from '@angular/core';
import { CustomInput, CustomButton } from '../../../../shared';
import {
  ANNUAL_INCOME,
  EMPLOYMENT_STATUS,
  SOURCE_OF_INVESTMENT_FUNDS,
} from '../../shared/models/kyc.model';
import { form, PathKind, required, SchemaPathTree, submit } from '@angular/forms/signals';
import { UpdateEmploymentInformationDto } from '../../shared/models/kyc.api.model';
import { MatError } from '@angular/material/input';
import { KycStore } from '../../shared/store/kyc.store';
import { ActivatedRoute, Router } from '@angular/router';
import { KYC_PHASE_THREE_ROUTES } from '../../../../core';

@Component({
  selector: 'app-employment-information',
  imports: [CustomInput, CustomButton, MatError],
  templateUrl: './employment-information.html',
  styleUrl: './employment-information.scss',
})
export class EmploymentInformation {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(KycStore);

  employmentStatuses = EMPLOYMENT_STATUS;
  annualIncomeOptions = ANNUAL_INCOME;
  sourceOfFundsOptions = SOURCE_OF_INVESTMENT_FUNDS;

  employmentInfoForm = form(
    signal<UpdateEmploymentInformationDto>({
      occupation: '',
      employmentStatus: null,
      companyName: '',
      companyAddress: '',
      annualIncome: null,
      sourceOfInvestmentFunds: null,
      businessName: '',
      annualTurnover: null,
      natureOfBusiness: '',
      businessRcNumber: '',
      lastPlaceOfEmployment: '',
      designation: '',
    }),
    this.defineSchema,
  );

  defineSchema(schemaPath: SchemaPathTree<UpdateEmploymentInformationDto, PathKind.Root>) {
    // Default required fields (not condition based)
    required(schemaPath.occupation, { message: 'Occupation is required' });
    required(schemaPath.employmentStatus, { message: 'Employment status is required' });

    // Conditional required fields for FULL_TIME
    required(schemaPath.companyName, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'FULL_TIME',
      message: 'Company name is required',
    });
    required(schemaPath.companyAddress, {
      when: ({ valueOf }) =>
        valueOf(schemaPath.employmentStatus) === 'FULL_TIME' ||
        valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'This field is required',
    });
    required(schemaPath.annualIncome, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'FULL_TIME',
      message: 'Annual income is required',
    });

    // Conditional required fields for SELF_EMPLOYED
    required(schemaPath.businessName, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'Business name is required',
    });
    required(schemaPath.annualTurnover, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'Annual turnover is required',
    });
    required(schemaPath.natureOfBusiness, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'Nature of business is required',
    });
    required(schemaPath.businessRcNumber, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'Business RC number is required',
    });

    // Shared source of investment funds requirement
    required(schemaPath.sourceOfInvestmentFunds, {
      when: ({ valueOf }) =>
        valueOf(schemaPath.employmentStatus) === 'FULL_TIME' ||
        valueOf(schemaPath.employmentStatus) === 'SELF_EMPLOYED',
      message: 'Source of investment funds is required',
    });

    // Conditional required fields for RETIRED
    required(schemaPath.lastPlaceOfEmployment, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'RETIRED',
      message: 'Last place of employment is required',
    });
    required(schemaPath.designation, {
      when: ({ valueOf }) => valueOf(schemaPath.employmentStatus) === 'RETIRED',
      message: 'Designation is required',
    });
  }

  async onSubmit() {
    await submit(this.employmentInfoForm, async (f) => {
      try {
        const payload = f().value();
        await this.store.updateEmploymentInformation(payload);
        this.router.navigate(
          [`../${KYC_PHASE_THREE_ROUTES.ROOT}/${KYC_PHASE_THREE_ROUTES.TAX_INFORMATION}`],
          { relativeTo: this.route.parent },
        );
      } catch (error) {
        console.error('Failed to submit employment info:', error);
      }
    });
  }
}
