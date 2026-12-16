import { Component, inject, signal } from '@angular/core';
import {
  CustomInput,
  CustomButton,
  AlertModal,
  IAlertModal,
  MODAL_CONFIG,
  FormValidatorUtil,
} from '../../../../shared';
import {
  NEX_OF_KIN_SOURCE_OF_INCOME,
  NEXT_OF_KIN_RELATIONSHIPS,
} from '../../shared/models/kyc.model';
import { MatIcon } from '@angular/material/icon';
import { MatError } from '@angular/material/input';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import {
  form,
  maxLength,
  PathKind,
  pattern,
  required,
  SchemaPathTree,
  submit,
} from '@angular/forms/signals';
import { UpdateNextOfKinInformationDto } from '../../shared/models/kyc.api.model';
import { KycStore } from '../../shared/store/kyc.store';
import { ROUTE_PATHS } from '../../../../core';

@Component({
  selector: 'app-next-of-kin-information',
  imports: [CustomInput, CustomButton, MatIcon, MatError],
  templateUrl: './next-of-kin-information.html',
  styleUrl: './next-of-kin-information.scss',
})
export class NextOfKinInformation {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly store = inject(KycStore);

  relationships = NEXT_OF_KIN_RELATIONSHIPS;
  sourceOfIncome = NEX_OF_KIN_SOURCE_OF_INCOME;

  nextOfKinForm = form(
    signal<UpdateNextOfKinInformationDto>({
      name: '',
      address: '',
      sourceOfIncome: '',
      dateOfBirth: '',
      relationship: '',
      emailAddress: '',
      phoneNumber: '',
    }),
    this.defineSchema,
  );

  defineSchema(schemaPath: SchemaPathTree<UpdateNextOfKinInformationDto, PathKind.Root>) {
    required(schemaPath.name, { message: 'Emergency contact name is required' });
    required(schemaPath.address, { message: 'Address is required' });
    required(schemaPath.sourceOfIncome, { message: 'Source of income is required' });
    required(schemaPath.dateOfBirth, { message: 'Date of birth is required' });
    required(schemaPath.relationship, { message: 'Relationship is required' });
    required(schemaPath.emailAddress, { message: 'Email address is required' });
    pattern(schemaPath.emailAddress, FormValidatorUtil.EMAIL_REGEX, {
      message: 'Please enter a valid email address',
    });
    required(schemaPath.phoneNumber, { message: 'Phone number is required' });
    maxLength(schemaPath.phoneNumber, 11);
    pattern(schemaPath.phoneNumber, FormValidatorUtil.PHONE_REGEX, {
      message: 'Please enter a valid phone number',
    });
  }

  async onSubmit() {
    await submit(this.nextOfKinForm, async (f) => {
      try {
        const payload = f().value();
        await this.store.updateNextOfKinInformation(payload);
        this.openSuccess();
      } catch (error) {
        console.error('Failed to submit next of kin info:', error);
      }
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Success!',
      subtitle:
        'Your Next of Kin information has been submitted. You can now proceed to your dashboard.',
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Continue to Dashboard',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.DASHBOARD}`]);
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.DASHBOARD}`]);
    };
  }
}
