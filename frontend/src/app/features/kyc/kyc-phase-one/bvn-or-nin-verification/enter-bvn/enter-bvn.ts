import { Component, inject, signal } from '@angular/core';
import { CustomInput, CustomButton } from '../../../../../shared';
import { MatError } from '@angular/material/input';
import { Router, ActivatedRoute } from '@angular/router';
import { KYC_PHASE_ONE_ROUTES } from '../../../../../core';
import { KycStore } from '../../../shared/store/kyc.store';
import { form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { IdentityDto } from '../../../shared/models/kyc.api.model';

@Component({
  selector: 'app-enter-bvn',
  imports: [CustomInput, MatError, CustomButton],
  templateUrl: './enter-bvn.html',
  styleUrl: './enter-bvn.scss',
})
export class EnterBvn {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(KycStore);

  identityForm = form(
    signal<IdentityDto>({
      identityType: 'BVN',
      identityNumber: '',
    }),
    (schemaPath) => {
      required(schemaPath.identityNumber, { message: 'Please enter a valid BVN' });
      minLength(schemaPath.identityNumber, 11, { message: 'BVN must be 11 digits' });
      maxLength(schemaPath.identityNumber, 11);
    },
  );

  async onSubmit() {
    await submit(this.identityForm, async (f) => {
      try {
        await this.store.tenderIdentity(f().value());
        this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.VERIFY_BVN}`], {
          relativeTo: this.route,
        });
      } catch (error) {
        console.error('Failed to tender identity:', error);
      }
    });
  }
}
