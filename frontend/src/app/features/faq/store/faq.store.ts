import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { FaqService } from '../service/faq.service';
import { initialState } from './state';
import { firstValueFrom } from 'rxjs';
import { GetFaqResponse } from '../models/faq.api.model';
import { ApiResponse } from '../../../core';

export const FaqStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, faqService = inject(FaqService)) => ({
    async getFaqs() {
      patchState(store, { loading: true, error: null });

      try {
        const response = (await firstValueFrom(faqService.getFaqs())) as ApiResponse<
          GetFaqResponse[]
        >;

        patchState(store, {
          loading: false,
          faqs: response.data,
        });

        return response;
      } catch (error) {
        patchState(store, { error: 'Something went wrong' });
        throw error;
      }
    },
  })),
);
