import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { AnalyticsService, SnackBarService } from '../../../shared';
import { ApiResponse } from '../../../core';
import { initialState } from './state';
import { AnalyticsRequest, GetAnalyticsResponse } from '../models/analytics.model';

export const AnalyticsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, analyticsService = inject(AnalyticsService)) => ({
    async getAnalytics(request: AnalyticsRequest) {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(analyticsService.getAnalytics(request))) as
          ApiResponse<GetAnalyticsResponse> | GetAnalyticsResponse;

        const data =
          (response as ApiResponse<GetAnalyticsResponse>)?.data ??
          (response as GetAnalyticsResponse);

        patchState(store, {
          loading: false,
          analytics: data,
        });

        return data;
      } catch (error: any) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
    clearAnalytics() {
      patchState(store, initialState);
    },
  })),
);
