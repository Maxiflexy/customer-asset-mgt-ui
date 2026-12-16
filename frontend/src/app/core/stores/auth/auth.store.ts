import { inject } from '@angular/core';
import { AuthService } from '../../services';
import { patchState, signalStore, withHooks, withMethods, withState } from '@ngrx/signals';
import { initialState } from './state';
import {
  ApiResponse,
  Complete2FaResetDto,
  GeneratedSecretResponse,
  InitiateResetPasswordDto,
  LoginDto,
  LoginResponse,
  ResetPasswordDto,
  TwoFaSignInDto,
} from '../../models';
import { firstValueFrom } from 'rxjs';
import { CookieService, SessionStorageUtil, StringUtil } from '../../../shared';
import { StorageKeys } from '../../enums';
import { KycStore } from '../../../features/kyc/shared/store/kyc.store';
import { KycStatus, NextKycStep } from '../../../features/kyc/shared/models/kyc.api.model';

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (
      store,
      authService = inject(AuthService),
      cookieService = inject(CookieService),
      kycStore = inject(KycStore),
    ) => ({
      async login(payload: LoginDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            authService.login(payload),
          )) as ApiResponse<LoginResponse>;

          patchState(store, { loading: false, response });

          if (response.data?.twoFaRequired) {
            patchState(store, { twoFaReference: response.data.reference, isTwoFaEnabled: true });
            return response.data;
          }

          this._applySession(response.data);
          return response.data;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async twoFaSignIn(payload: TwoFaSignInDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            authService.twoFaSignIn(payload),
          )) as ApiResponse<LoginResponse>;

          patchState(store, { loading: false, twoFaReference: null });
          this.setTwoFaEnabled(true);
          this._applySession(response.data);
          return response.data;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      setTwoFaEnabled(enabled: boolean): void {
        patchState(store, { isTwoFaEnabled: enabled });
        SessionStorageUtil.setItem(StorageKeys.TWO_FA_ENABLED, String(enabled));
      },

      async initiate2FaReset(email: string) {
        patchState(store, { loading: true, error: null });

        try {
          await firstValueFrom(authService.initiate2FaReset(email));
          patchState(store, { loading: false, recoveryEmail: email });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async validate2FaResetCode(email: string, verificationCode: string) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            authService.validate2FaResetCode(email, verificationCode),
          )) as ApiResponse<GeneratedSecretResponse>;

          patchState(store, {
            loading: false,
            recoverySecret: response.data,
            recoveryCode: verificationCode,
          });
          return response.data;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async complete2FaReset(payload: Complete2FaResetDto) {
        patchState(store, { loading: true, error: null });

        try {
          await firstValueFrom(authService.complete2FaReset(payload));
          patchState(store, {
            loading: false,
            recoveryEmail: null,
            recoverySecret: null,
            recoveryCode: null,
          });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      _applySession(data: LoginResponse | undefined | null): void {
        if (!data) return;
        const { accessToken, kycStatus, nextKycStep, canBuyInvestmentProducts, twoFaRequired, notificationsEnabled } = data;
        const decodedJWT = StringUtil.decodeJWT(accessToken || '');
        cookieService.set(StorageKeys.ACCESS_TOKEN, accessToken || '', decodedJWT.exp);

        if (decodedJWT?.fn) {
          SessionStorageUtil.setItem(StorageKeys.FIRST_NAME, decodedJWT.fn);
        }

        if (kycStatus && nextKycStep) {
          SessionStorageUtil.setItem(StorageKeys.KYC_STATUS, kycStatus);
          SessionStorageUtil.setItem(StorageKeys.NEXT_KYC_STEP, nextKycStep);
          kycStore.patchKycStates({
            canBuyInvestmentProducts: canBuyInvestmentProducts ?? false,
            kycStatus: kycStatus as KycStatus,
            nextKycStep: nextKycStep as NextKycStep,
          });
        }

        const twoFaEnabled = twoFaRequired ?? false;
        SessionStorageUtil.setItem(StorageKeys.TWO_FA_ENABLED, String(twoFaEnabled));
        patchState(store, { isTwoFaEnabled: twoFaEnabled });

        const notifEnabled = notificationsEnabled ?? false;
        SessionStorageUtil.setItem(StorageKeys.NOTIFICATIONS_ENABLED, String(notifEnabled));
        patchState(store, { notificationsEnabled: notifEnabled });
      },
      async initiatePasswordReset(payload: InitiateResetPasswordDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            authService.initiateResetPassword(payload),
          )) as ApiResponse<any>;

          patchState(store, {
            loading: false,
            email: payload.email,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },
      async resetPassword(payload: ResetPasswordDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            authService.resetPassword(payload),
          )) as ApiResponse<ResetPasswordDto>;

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

      setVerificationCode(code: string) {
        patchState(store, { verificationCode: code });
      },
    }),
  ),
  withHooks((store) => ({
    onInit() {
      patchState(store, {
        isTwoFaEnabled: SessionStorageUtil.getItem(StorageKeys.TWO_FA_ENABLED) === 'true',
        notificationsEnabled: SessionStorageUtil.getItem(StorageKeys.NOTIFICATIONS_ENABLED) === 'true',
      });
    },
  })),
);
