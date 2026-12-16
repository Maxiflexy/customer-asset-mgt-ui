import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { CampaignService } from '../../services';
import { initialState, CampaignState } from './state';
import { Campaign } from '../../models';
import { ApiResponse } from '../../../core';

export const CampaignStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, campaignService = inject(CampaignService)) => ({
    async getCampaigns() {
      if (store.loaded()) {
        return store.campaigns();
      }

      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(campaignService.getCampaigns())) as ApiResponse<
          Campaign[]
        >;

        patchState(store, {
          loading: false,
          loaded: true,
          campaigns: response.data ?? [],
        });

        return response.data ?? [];
      } catch (error) {
        patchState(store, { loading: false, error: 'Something went wrong' });
        throw error;
      }
    },
  })),
);
