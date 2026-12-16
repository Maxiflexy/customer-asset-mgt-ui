import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { TransactionService } from '../service/transaction.service';
import { SnackBarService } from '../../../shared';
import { ApiResponse } from '../../../core';
import { initialState } from './transactions.state';
import { TransactionResponse } from '../models/transactions.api.model';

export const TransactionStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (
      store,
      transactionService = inject(TransactionService),
      snackbarService = inject(SnackBarService),
    ) => ({
      async getTransactionDetails(id: string) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            transactionService.getTransactionDetails(id),
          )) as ApiResponse<TransactionResponse>;

          patchState(store, {
            loading: false,
            transaction: response.data,
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },
    }),
  ),
);
