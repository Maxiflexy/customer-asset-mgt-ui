import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import {
  CustomInput,
  CustomButton,
  IconService,
  IIcon,
  CustomFileInput,
  UploadOptions,
  FileService,
  FileUploadApiResponse,
} from '../../../../shared';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiResponse, KYC_PHASE_ONE_ROUTES } from '../../../../core';
import { FileType, IDENTIFICATION_TYPES } from '../../shared/models/kyc.model';
import { UpdateIdInformationDto } from '../../shared/models/kyc.api.model';
import { MatError } from '@angular/material/input';
import { KycStore } from '../../shared/store/kyc.store';
import { form, PathKind, required, SchemaPathTree, submit } from '@angular/forms/signals';

@Component({
  selector: 'app-id-information',
  imports: [CustomInput, CustomButton, CustomFileInput, MatError],
  templateUrl: './id-information.html',
  styleUrl: './id-information.scss',
})
export class IdInformation {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly iconService = inject(IconService);
  readonly fileService = inject(FileService);
  readonly store = inject(KycStore);

  identificationTypes = IDENTIFICATION_TYPES;
  icons: IIcon[] = [
    {
      name: 'profile',
      path: 'assets/icons/profile.svg',
    },
    {
      name: 'mark-sm',
      path: 'assets/icons/mark-sm.svg',
    },
  ];

  uploadOptions: UploadOptions = {
    requestParams: {
      fileType: FileType.MEANS_OF_IDENTIFICATION,
    },
  };

  idForm = form(
    signal<UpdateIdInformationDto>({
      meansOfIdentification: '',
      meansOfIdentificationFileId: '',
      idNumber: '',
    }),
    this.defineSchema,
  );

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  defineSchema(schemaPath: SchemaPathTree<UpdateIdInformationDto, PathKind.Root>) {
    required(schemaPath.meansOfIdentification, { message: 'This field is required' });
    required(schemaPath.meansOfIdentificationFileId, { message: 'This field is required' });
    required(schemaPath.idNumber, { message: 'This field is required' });
  }

  onUpload(response: ApiResponse<FileUploadApiResponse>) {
    const fileId = response?.data?.fileId;

    if (fileId) {
      this.idForm.meansOfIdentificationFileId().value.set(fileId);
    }
  }

  onFileRemoved() {
    this.idForm.meansOfIdentificationFileId().value.set('');
  }

  async onSubmit() {
    await submit(this.idForm, async (f) => {
      try {
        const value = f().value() as UpdateIdInformationDto;

        await this.store.updateIdInformation(value);

        this.goToIndemnityStep();
      } catch (error) {
        console.error('Error submitting form', error);
      }
    });
  }

  goToIndemnityStep() {
    this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.INDEMNITY}`], { relativeTo: this.route });
  }
}
