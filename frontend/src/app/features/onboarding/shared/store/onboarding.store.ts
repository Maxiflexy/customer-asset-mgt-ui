import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { OnboardingService } from '../service/onboarding.service';
import {
  CompleteOnboardingDto,
  InitiateOnboardingDto,
  IVerifyOtpDto,
} from '../models/onboarding.api.model';
import { initialState } from './state';
import { ApiResponse } from '../../../../core/models';
import { StorageKeys } from '../../../../core/enums';
import { SessionStorageUtil } from '../../../../shared/utils/session-storage.util';

export const OnboardingStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, onboardingService = inject(OnboardingService)) => ({
    async initiateOnboarding(payload: InitiateOnboardingDto) {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          onboardingService.initiateOnboarding(payload),
        )) as ApiResponse<{ reference: string; maskedEmail: string }>;

        onboardingService.onboardingData.set(payload);

        patchState(store, {
          loading: false,
          reference: response.data?.reference,
          maskedEmail: response.data?.maskedEmail,
          response,
        });

        // Store the reference and masked_email in session storage in case of page refresh
        SessionStorageUtil.setItem(StorageKeys.REFERENCE, response.data?.reference as string);
        SessionStorageUtil.setItem(StorageKeys.MASKED_EMAIL, response.data?.maskedEmail as string);

        return response;
      } catch (error) {
        patchState(store, { loading: false, error: 'Something went wrong' });
        throw error;
      }
    },
    async verifyOTP(payload: IVerifyOtpDto, type: 'phone-otp' | 'email-otp') {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          onboardingService.verifyOTP(payload, type),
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
    async completeOnboarding(payload: CompleteOnboardingDto) {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          onboardingService.completeOnboarding(payload),
        )) as ApiResponse<any>;

        SessionStorageUtil.removeItem(StorageKeys.REFERENCE);
        SessionStorageUtil.removeItem(StorageKeys.MASKED_EMAIL);

        this.resetStore();

        return response;
      } catch (error) {
        patchState(store, { loading: false, error: 'Something went wrong' });
        throw error;
      }
    },
    setPassword(password: string): void {
      patchState(store, { password });
    },
    resetStore(): void {
      patchState(store, initialState);
    },
  })),
);
