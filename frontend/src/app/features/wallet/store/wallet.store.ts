import { inject } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import moment from 'moment';
import { ApiResponse } from '../../../core';
import { DownloadUtil, SnackBarService, StringUtil } from '../../../shared';
import { WalletService } from '../service/wallet.service';
import { initialState, WalletState } from './state';
import {
  DownloadStatementDto,
  GetWalletResponse,
  InitiateFundWalletDto,
  InitiateFundWalletResponse,
  WithdrawFundDto,
} from '../models/wallet.api.model';

export const WalletStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (store, walletService = inject(WalletService), snackbarService = inject(SnackBarService)) => ({
      async getWallets(requestParams?: any) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            walletService.getWallets(requestParams),
          )) as ApiResponse<GetWalletResponse[]>;

          patchState(store, {
            loading: false,
            wallet: response.data?.[0] || null,
          });

          return response;
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async initiateWalletFunding(
        payload: InitiateFundWalletDto,
      ): Promise<ApiResponse<InitiateFundWalletResponse>> {
        patchState(store, { error: null });

        try {
          const response = (await firstValueFrom(
            walletService.initiateWalletFunding(payload),
          )) as ApiResponse<InitiateFundWalletResponse>;

          patchState(store);

          return response;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async withdrawFunds(payload: WithdrawFundDto): Promise<ApiResponse<any>> {
        patchState(store, { error: null });

        try {
          const response = (await firstValueFrom(
            walletService.withdrawFunds(payload),
          )) as ApiResponse<any>;

          patchState(store);

          return response;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async downloadStatement(payload: DownloadStatementDto): Promise<HttpResponse<Blob>> {
        patchState(store, { downloadingStatement: true, error: null });

        const customerWalletId = payload.id || store.wallet()?.customerWalletId;

        if (!customerWalletId) {
          const errorMessage = 'Customer wallet not found';
          patchState(store, { downloadingStatement: false, error: errorMessage });
          snackbarService.openSnackBar(errorMessage, 'error');
          throw new Error(errorMessage);
        }

        const formattedStartDate = moment(payload.startDate).format('YYYY-MM-DD');
        const formattedEndDate = moment(payload.endDate).format('YYYY-MM-DD');

        try {
          const response = (await firstValueFrom(
            walletService.downloadStatement({
              startDate: formattedStartDate,
              endDate: formattedEndDate,
              id: customerWalletId,
            }),
          )) as HttpResponse<Blob>;

          const blob = response.body;
          if (!blob) {
            throw new Error('Downloaded statement file is empty');
          }

          DownloadUtil.fileDownload('Wallet Statement - ', 'pdf', blob);

          patchState(store, { downloadingStatement: false });
          snackbarService.openSnackBar('Statement downloaded successfully', 'success');

          return response;
        } catch (error: any) {
          let errorMessage = 'Failed to download statement';

          if (error?.error instanceof Blob) {
            try {
              const errorText = await error.error.text();
              const parsedError = JSON.parse(errorText);
              errorMessage =
                parsedError?.message ||
                (Array.isArray(parsedError?.errors) && parsedError.errors[0]?.message) ||
                parsedError?.error ||
                errorMessage;
            } catch {
              if (error?.statusText && error.status !== 0) {
                errorMessage = error.statusText;
              }
            }
          } else if (error?.error) {
            errorMessage =
              error.error?.message ||
              (Array.isArray(error.error?.errors) && error.error.errors[0]?.message) ||
              error.error?.error ||
              StringUtil.getErrorMessage(error.error, errorMessage);
          } else if (error?.message) {
            errorMessage = error.message;
          }

          patchState(store, {
            downloadingStatement: false,
            error: errorMessage,
          });

          snackbarService.openSnackBar(errorMessage, 'error');
          throw error;
        }
      },

      resetStore(): void {
        patchState(store, initialState);
      },

      patchWalletStates(states: Partial<WalletState>) {
        patchState(store, states);
      },
    }),
  ),
);
