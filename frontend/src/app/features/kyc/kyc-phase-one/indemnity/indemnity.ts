import { Component, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {
  CustomButton,
  CustomFileInput,
  FileService,
  FileUploadApiResponse,
  UploadOptions,
} from '../../../../shared';
import { KYC_PHASE_ONE_ROUTES } from '../../../../core/constants/routes/kyc.routes.constant';
import { FileType } from '../../shared/models/kyc.model';
import { MatError } from '@angular/material/input';
import { ApiResponse } from '../../../../core';
import { KycStore } from '../../shared/store/kyc.store';
import { UpdateIndemnityDto } from '../../shared/models/kyc.api.model';
import { form, required, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-indemnity',
  imports: [CustomButton, CustomFileInput, MatError],
  templateUrl: './indemnity.html',
  styleUrl: './indemnity.scss',
})
export class Indemnity {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly fileService = inject(FileService);
  readonly store = inject(KycStore);

  indemnityForm = form(
    signal<UpdateIndemnityDto>({
      indemnityFileId: '',
    }),
    (schemaPath) => {
      required(schemaPath.indemnityFileId, { message: 'This field is required' });
    },
  );

  uploadOptions: UploadOptions = {
    requestParams: {
      fileType: FileType.INDEMNITY_SIGNATURE,
    },
  };

  onUpload(response: ApiResponse<FileUploadApiResponse>) {
    const fileId = response?.data?.fileId;

    if (fileId) {
      this.indemnityForm.indemnityFileId().value.set(fileId);
    }
  }

  onFileRemoved() {
    this.indemnityForm.indemnityFileId().value.set('');
  }

  async onSubmit() {
    await submit(this.indemnityForm, async (f) => {
      try {
        const payload: UpdateIndemnityDto = f().value();

        await this.store.updateIndemnity(payload);

        this.goToDataProtectionPolicyStep();
      } catch (error) {
        console.error('Error submitting form', error);
      }
    });
  }

  goToDataProtectionPolicyStep() {
    this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.DATA_PROTECTION_POLICY}`], {
      relativeTo: this.route,
    });
  }
}
