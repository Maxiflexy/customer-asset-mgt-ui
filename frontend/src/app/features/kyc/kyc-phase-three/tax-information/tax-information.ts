import { Component, inject, signal } from '@angular/core';
import { CustomInput, CustomButton, SelectOption } from '../../../../shared';
import { form, PathKind, required, SchemaPathTree, submit, validate } from '@angular/forms/signals';
import { UpdateTaxInformationDto } from '../../shared/models/kyc.api.model';
import { MatError } from '@angular/material/input';
import { KycStore } from '../../shared/store/kyc.store';
import { ActivatedRoute, Router } from '@angular/router';
import { KYC_PHASE_FOUR_ROUTES } from '../../../../core';

@Component({
  selector: 'app-tax-information',
  imports: [CustomInput, CustomButton, MatError],
  templateUrl: './tax-information.html',
  styleUrl: './tax-information.scss',
})
export class TaxInformation {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(KycStore);

  residenceOption: SelectOption<boolean>[] = [
    { value: true, label: 'Yes' },
    { value: false, label: 'No' },
  ];
  tinOptions: SelectOption<boolean>[] = [
    { value: true, label: 'Yes' },
    { value: false, label: 'No' },
  ];

  taxForm = form(
    signal<UpdateTaxInformationDto>({
      residentInNigeria: null,
      hasTaxIdentificationNumber: null,
      country: 'Nigeria',
      reason: null,
      taxIdentificationNumber: null,
      clientName: null,
      date: null,
    }),
    this.defineSchema,
  );

  defineSchema(schemaPath: SchemaPathTree<UpdateTaxInformationDto, PathKind.Root>) {
    validate(schemaPath.residentInNigeria, ({ value }) =>
      value() === null ? { kind: 'required', message: 'This field is required' } : null,
    );

    required(schemaPath.country, {
      when: ({ valueOf }) => valueOf(schemaPath.residentInNigeria) === false,
      message: 'Country is required',
    });

    validate(schemaPath.hasTaxIdentificationNumber, ({ value }) =>
      value() === null ? { kind: 'required', message: 'This field is required' } : null,
    );

    required(schemaPath.taxIdentificationNumber, {
      when: ({ valueOf }) => valueOf(schemaPath.hasTaxIdentificationNumber) === true,
      message: 'Tax Identification Number is required',
    });

    required(schemaPath.clientName, {
      when: ({ valueOf }) => valueOf(schemaPath.hasTaxIdentificationNumber) === true,
      message: 'Client name is required',
    });

    required(schemaPath.date, {
      when: ({ valueOf }) => valueOf(schemaPath.hasTaxIdentificationNumber) === true,
      message: 'Date is required',
    });

    required(schemaPath.reason, {
      when: ({ valueOf }) => valueOf(schemaPath.hasTaxIdentificationNumber) === false,
      message: 'Reason is required',
    });
  }

  async onSubmit() {
    await submit(this.taxForm, async (f) => {
      try {
        const payload = f().value();
        await this.store.updateTaxInformation(payload);
        this.router.navigate(
          [`../${KYC_PHASE_FOUR_ROUTES.ROOT}/${KYC_PHASE_FOUR_ROUTES.NEXT_OF_KIN_INFORMATION}`],
          { relativeTo: this.route.parent },
        );
      } catch (error) {
        console.error('Failed to submit tax info:', error);
      }
    });
  }
}
