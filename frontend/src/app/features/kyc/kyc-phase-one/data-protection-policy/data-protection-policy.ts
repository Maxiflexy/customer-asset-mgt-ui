import { Component, inject, signal } from '@angular/core';
import { AlertModal, CustomButton, IAlertModal, MODAL_CONFIG } from '../../../../shared';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatError } from '@angular/material/input';
import { KycStore } from '../../shared/store/kyc.store';
import { UpdateDataProtectionPolicyDto } from '../../shared/models/kyc.api.model';
import { ROUTE_PATHS } from '../../../../core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import {
  form,
  FormField,
  PathKind,
  SchemaPathTree,
  submit,
  validate,
} from '@angular/forms/signals';

@Component({
  selector: 'app-data-protection-policy',
  imports: [CustomButton, MatCheckbox, FormField, MatError],
  templateUrl: './data-protection-policy.html',
  styleUrl: './data-protection-policy.scss',
})
export class DataProtectionPolicy {
  readonly store = inject(KycStore);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  dataProtectionPolicyForm = form(
    signal<UpdateDataProtectionPolicyDto>({
      hasReadDataProtectionPolicy: false,
    }),
    this.defineSchema,
  );

  defineSchema(schemaPath: SchemaPathTree<UpdateDataProtectionPolicyDto, PathKind.Root>) {
    validate(schemaPath.hasReadDataProtectionPolicy, ({ value }) => {
      if (!value()) {
        return { kind: 'required', message: 'This field is required' };
      }

      return null;
    });
  }

  async onSubmit() {
    await submit(this.dataProtectionPolicyForm, async (f) => {
      try {
        await this.store.updateDataProtectionPolicy(f().value());

        this.openSuccess();
      } catch (error) {
        console.error('Failed to submit data protection policy', error);
      }
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Success!',
      subtitle:
        'Your details has been submitted to our review team, and we will get back to you within 24 hours, you can proceed to your dashboard.',
      img: 'assets/images/alerts/success-check.png',
      solidBtnText: 'Continue to Dashboard',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.DASHBOARD}`]);
    };
  }
}
