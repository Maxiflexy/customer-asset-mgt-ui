import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { initialState } from './state';
import { firstValueFrom } from 'rxjs';
import { ApiResponse } from '../../../core';
import { SupportService } from '../service/support.service';
import { GetSupportSettings, LogSupportTicket } from '../models/support.api.model';

export const SupportStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, supportService = inject(SupportService)) => ({
    async getSupportSettings() {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          supportService.getSupportSettings(),
        )) as ApiResponse<GetSupportSettings>;

        patchState(store, {
          loading: false,
          settingsLoaded: true,
          supportSettings: response.data,
        });

        return response;
      } catch (error) {
        patchState(store, {
          loading: false,
          settingsLoaded: true,
          error: 'Something went wrong',
        });
        throw error;
      }
    },

    async logTicket(payload: LogSupportTicket) {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(
          supportService.logTicket(payload),
        )) as ApiResponse<any>;

        return response;
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
  })),
);
