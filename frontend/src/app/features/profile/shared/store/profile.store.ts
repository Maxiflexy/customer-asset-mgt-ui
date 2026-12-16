import { signalStore, withComputed } from '@ngrx/signals';
import {
  CompletePasswordResetDto,
  CompletePinResetDto,
  CompleteSetup2FaDto,
  CustomerReferralsResponse,
  GeneratedSecretResponse,
  GetProfilePicture,
  GetProfileResponse,
  GetReferralsParams,
  IBankInformationResponse,
  InitiatePasswordResetDto,
  TogglePushNotificationDto,
  UpdateBankAccountDto,
} from '../models/profile.api.model';
import { ProfileService } from '../service/profile.service';
import { computed, inject } from '@angular/core';
import { patchState, withMethods, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { last } from 'rxjs/operators';
import { ApiResponse } from '../../../../core/models';
import { initialState } from './state';
import { SnackBarService } from '../../../../shared';
import { AuthStore } from '../../../../core';
import { FileUploadProgressService } from '../../../../shared/services/file-upload-progress.service';

export const ProfileStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    profilePictureUrl: computed(() => {
      const picture = store.profilePicture();
      if (!picture?.hasProfilePicture || !picture.image) return null;

      if (picture.image.startsWith('data:') || picture.image.startsWith('http')) {
        return picture.image;
      }

      const contentType = picture.contentType || 'image/png';
      return `data:${contentType};base64,${picture.image}`;
    }),
  })),
  withMethods(
    (
      store,
      profileService = inject(ProfileService),
      snackbarService = inject(SnackBarService),
      authStore = inject(AuthStore),
      fileUploadService = inject(FileUploadProgressService),
    ) => ({
      async initiatePasswordReset(payload: InitiatePasswordResetDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.initiatePasswordReset(payload),
          )) as ApiResponse<{ message: string }>;

          const successMessage = response.data?.message as string;
          snackbarService.openSnackBar(successMessage, 'success');

          patchState(store, {
            loading: false,
            response,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async completePasswordReset(payload: CompletePasswordResetDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.completePasswordReset(payload),
          )) as ApiResponse<any>;

          this.resetStore();

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async initiatePinReset() {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.initiatePinReset(),
          )) as ApiResponse<{ message: string }>;

          const successMessage = response.data?.message;
          if (successMessage) {
            snackbarService.openSnackBar(successMessage, 'success');
          }

          patchState(store, {
            loading: false,
            response,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async completePinReset(payload: CompletePinResetDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.completePinReset(payload),
          )) as ApiResponse<any>;

          this.resetStore();

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async togglePushNotification(payload: TogglePushNotificationDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.togglePushNotification(payload),
          )) as ApiResponse<{ message: string }>;

          const successMessage = response.data?.message as string;
          snackbarService.openSnackBar(successMessage, 'success');

          patchState(store, {
            loading: false,
            response,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async initiateUpdateBankInformation() {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.initiateUpdateBankInformation(),
          )) as ApiResponse<{ message: string }>;

          const successMessage = response.data?.message as string;
          snackbarService.openSnackBar(successMessage, 'success');

          patchState(store, {
            loading: false,
            response,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async updateBankInformation(payload: UpdateBankAccountDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.updateBankInformation(payload),
          )) as ApiResponse<any>;

          patchState(store, {
            loading: false,
            response,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async getProfile() {
        patchState(store, { error: null });

        try {
          const response = (await firstValueFrom(
            profileService.getProfile(),
          )) as ApiResponse<GetProfileResponse>;

          patchState(store, {
            user: response.data,
          });

          return response;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async getBankInformation() {
        patchState(store, { fetchingBankInformation: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.getBankInformation(),
          )) as ApiResponse<IBankInformationResponse>;

          patchState(store, {
            bankInfo: response?.data,
            fetchingBankInformation: false,
          });

          return response;
        } catch (error) {
          patchState(store, { fetchingBankInformation: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async setup2Fa() {
        patchState(store, { fetchingTwoFaSetup: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.setup2Fa(),
          )) as ApiResponse<GeneratedSecretResponse>;

          patchState(store, {
            twoFaSetup: response.data,
            fetchingTwoFaSetup: false,
          });

          return response;
        } catch (error) {
          patchState(store, { fetchingTwoFaSetup: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async completeSetup2Fa(payload: CompleteSetup2FaDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.completeSetup2Fa(payload),
          )) as ApiResponse<{ message: string }>;

          const successMessage = response.data?.message ?? '2FA setup complete';
          snackbarService.openSnackBar(successMessage, 'success');

          authStore.setTwoFaEnabled(true);
          patchState(store, { loading: false });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async toggle2Fa(enabled: boolean) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.toggle2Fa(enabled),
          )) as ApiResponse<{ message: string }>;

          const successMessage =
            response.data?.message ?? `2FA ${enabled ? 'enabled' : 'disabled'}`;
          snackbarService.openSnackBar(successMessage, 'success');

          authStore.setTwoFaEnabled(enabled);
          patchState(store, { loading: false });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async getReferrals(params: GetReferralsParams = {}) {
        patchState(store, { fetchingReferrals: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.getReferrals(params),
          )) as ApiResponse<CustomerReferralsResponse>;

          patchState(store, {
            referrals: response.data,
            fetchingReferrals: false,
          });

          return response;
        } catch (error) {
          patchState(store, { fetchingReferrals: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async getProfilePicture() {
        patchState(store, { loadingProfilePicture: true, error: null });

        try {
          const response = (await firstValueFrom(
            profileService.getProfilePicture(),
          )) as ApiResponse<GetProfilePicture>;

          patchState(store, {
            profilePicture: response.data ?? null,
            loadingProfilePicture: false,
          });

          return response.data;
        } catch (error) {
          patchState(store, { loadingProfilePicture: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async uploadProfilePicture(file: File) {
        patchState(store, { uploadingProfilePicture: true, error: null });

        try {
          await firstValueFrom(
            fileUploadService
              .upload(file, (formData) => profileService.uploadProfilePicture(formData), {
                convertTo: 'formData',
                formDataKey: 'file',
              })
              .pipe(last()),
          );

          patchState(store, { uploadingProfilePicture: false });
          snackbarService.openSnackBar('Profile picture updated', 'success');

          await this.getProfilePicture();
        } catch (error) {
          patchState(store, { uploadingProfilePicture: false, error: 'Something went wrong' });
          snackbarService.openSnackBar('Failed to update profile picture', 'error');
          throw error;
        }
      },

      async deleteProfilePicture() {
        patchState(store, { deletingProfilePicture: true, error: null });

        try {
          await firstValueFrom(profileService.deleteProfilePicture());

          patchState(store, {
            profilePicture: null,
            deletingProfilePicture: false,
          });
          snackbarService.openSnackBar('Profile picture removed', 'success');
        } catch (error) {
          patchState(store, { deletingProfilePicture: false, error: 'Something went wrong' });
          snackbarService.openSnackBar('Failed to remove profile picture', 'error');
          throw error;
        }
      },

      setPassword(password: string): void {
        patchState(store, { password });
      },
      setOldPin(oldPin: string): void {
        patchState(store, { oldPin });
      },
      resetStore(): void {
        patchState(store, initialState);
      },
    }),
  ),
);
