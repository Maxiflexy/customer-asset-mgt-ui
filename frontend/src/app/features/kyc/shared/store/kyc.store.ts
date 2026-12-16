import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { initialState, KycState } from './state';
import { ApiResponse } from '../../../../core/models';
import {
  IdentityDto,
  InvestmentExperienceDto,
  KycProfileResponse,
  KycStatus,
  NextKycStep,
  UpdateBankInformationDto,
  UpdateDataProtectionPolicyDto,
  UpdateEmploymentInformationDto,
  UpdateIdInformationDto,
  UpdateIndemnityDto,
  UpdateNextOfKinInformationDto,
  UpdatePersonalInformationDto,
  UpdateTaxInformationDto,
  VerifyBvnOtpDto,
} from '../models/kyc.api.model';
import { KycService } from '../service/kyc.service';
import { StorageKeys } from '../../../../core';
import { mapKycProfileResponseToState } from '../models/kyc.mapper';
import { SessionStorageUtil } from '../../../../shared/utils/session-storage.util';

const saveKycStatus = (data: { nextStep: NextKycStep; kycStatus: KycStatus }) => {
  SessionStorageUtil.setItem(StorageKeys.KYC_STATUS, data.kycStatus);
  SessionStorageUtil.setItem(StorageKeys.NEXT_KYC_STEP, data.nextStep);
};

export const KycStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => {
    const isPhaseOneCompleted = computed(
      () =>
        !!(
          store.identityInputCompleted() &&
          store.faceMatchCompleted() &&
          store.personalInformationCompleted() &&
          store.idAndBankInformationCompleted() &&
          store.indemnityCompleted() &&
          store.dataProtectionPolicyCompleted()
        ),
    );

    const isPhaseTwoCompleted = computed(() => !!store.employmentInformationCompleted());
    const isPhaseThreeCompleted = computed(() => !!store.taxInformationCompleted());
    const isPhaseFourCompleted = computed(() => !!store.nextOfKinCompleted());

    const isAllKycCompleted = computed(
      () =>
        isPhaseOneCompleted() &&
        isPhaseTwoCompleted() &&
        isPhaseThreeCompleted() &&
        isPhaseFourCompleted(),
    );

    const currentKycPhase = computed(() => {
      if (store.kycStatus() === 'PENDING_APPROVAL') {
        return 'PENDING_APPROVAL';
      }
      if (!isPhaseOneCompleted()) {
        return 'PHASE_ONE';
      }
      if (!isPhaseTwoCompleted()) {
        return 'PHASE_TWO';
      }
      if (!isPhaseThreeCompleted()) {
        return 'PHASE_THREE';
      }
      if (!isPhaseFourCompleted()) {
        return 'PHASE_FOUR';
      }
      return null;
    });

    const activeNextKycStep = computed((): keyof typeof NextKycStep | null => {
      if (store.kycStatus() === 'PENDING_APPROVAL') {
        return null;
      }
      if (!store.identityInputCompleted()) {
        return NextKycStep.IDENTITY_INPUT;
      }
      if (!store.faceMatchCompleted()) {
        return NextKycStep.FACE_MATCH;
      }
      if (!store.personalInformationCompleted()) {
        return NextKycStep.PERSONAL_INFORMATION_CONFIRMATION;
      }
      if (!store.idAndBankInformationCompleted()) {
        return NextKycStep.ID_AND_BANK_INFORMATION;
      }
      if (!store.indemnityCompleted()) {
        return NextKycStep.INDEMNITY;
      }
      if (!store.dataProtectionPolicyCompleted()) {
        return NextKycStep.DATA_PROTECTION_POLICY;
      }
      if (!store.employmentInformationCompleted()) {
        return NextKycStep.EMPLOYMENT_INFORMATION;
      }
      if (!store.taxInformationCompleted()) {
        return NextKycStep.TAX_INFORMATION;
      }
      if (!store.nextOfKinCompleted()) {
        return NextKycStep.NEXT_OF_KIN_INFORMATION;
      }
      return NextKycStep.COMPLETED;
    });

    return {
      isPhaseOneCompleted,
      isPhaseTwoCompleted,
      isPhaseThreeCompleted,
      isPhaseFourCompleted,
      isAllKycCompleted,
      currentKycPhase,
      activeNextKycStep,
    };
  }),
  withMethods((store, kycService = inject(KycService)) => ({
    async tenderIdentity(payload: IdentityDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateIdentity(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async verifyBvnOtp(payload: VerifyBvnOtpDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.verifyOtp(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateProfileInformation(payload: UpdatePersonalInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updatePersonalInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async getKycProfile() {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          kycService.getKycProfile(),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          loading: false,
          ...data,
        });

        return response.data;
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateIdInformation(payload: UpdateIdInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateIdInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateBankInformation(payload: UpdateBankInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateBankInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateIndemnity(payload: UpdateIndemnityDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateIndemnity(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateDataProtectionPolicy(payload: UpdateDataProtectionPolicyDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateDataProtectionPolicy(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateEmploymentInformation(payload: UpdateEmploymentInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateEmploymentInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateTaxInformation(payload: UpdateTaxInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateTaxInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async updateNextOfKinInformation(payload: UpdateNextOfKinInformationDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateNextOfKinInformation(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },

    async updateInvestmentExperience(payload: InvestmentExperienceDto) {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(
          kycService.updateInvestmentExperience(payload),
        )) as ApiResponse<KycProfileResponse>;

        const data = mapKycProfileResponseToState(response.data as KycProfileResponse);

        saveKycStatus({
          kycStatus: data.kycStatus,
          nextStep: data.nextKycStep,
        });

        patchState(store, {
          ...data,
        });
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    resetStore(): void {
      patchState(store, initialState);
    },
    patchKycStates(states: Partial<KycState>) {
      patchState(store, states);
    },
  })),
);
