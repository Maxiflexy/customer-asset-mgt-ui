import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { InstitutionService } from '../../services';
import { ApiResponse } from '../../../core';
import { InstitutionState, initialState } from './state';
import { GetBanksResponse, NameEnquiryDto, NameEnquiryResponse } from '../../models';

export const InstitutionStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, institutionService = inject(InstitutionService)) => ({
    async getBanks() {
      patchState(store, { error: null });

      try {
        const response = (await firstValueFrom(institutionService.getBanks())) as ApiResponse<
          GetBanksResponse[]
        >;

        patchState(store, {
          banks: response.data,
        });

        return response;
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    async validateAccount(payload: NameEnquiryDto) {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          institutionService.validateAccount(payload),
        )) as ApiResponse<NameEnquiryResponse>;

        patchState(store, {
          loading: false,
          response: response.data,
        });

        return response;
      } catch (error) {
        patchState(store, { loading: false, error: 'Something went wrong' });
        throw error;
      }
    },
    resetStore(): void {
      patchState(store, initialState);
    },
    patchInstitutionStates(states: Partial<InstitutionState>) {
      patchState(store, states);
    },
  })),
);
