import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { ApiResponse } from '../../../../core';
import { PortfolioService } from '../service/portfolio.service';
import { initialState } from './state';
import { PaginationDto, SnackBarService, StringUtil, DownloadUtil } from '../../../../shared';
import {
  DownloadStatementDto,
  GetInvestmentResponse,
  GetPortfolioSummaryResponse,
  GetProductCategoriesResponse,
  GetProductResponse,
  InvestmentTopUpDto,
  LiquidationDto,
  PurchaseProductDto,
  PurchaseQuoteRequestDto,
  PurchaseQuoteResponse,
  SendCodeDto,
  ValidateLiquidationQuoteResponse,
  ValidatePurchaseResponse,
} from '../models/portfolio.api.model';
import { HttpResponse } from '@angular/common/http';
import moment from 'moment';

export const PortfolioStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (
      store,
      portfolioService = inject(PortfolioService),
      snackbarService = inject(SnackBarService),
    ) => ({
      async getProducts(payload?: any) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(portfolioService.getProducts())) as ApiResponse<{
            content: GetProductResponse[];
          }>;

          patchState(store, {
            loading: false,
            products: response.data?.content,
          });

          return response.data?.content;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },
      async getProductDetails(productId: string) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getProductDetails(productId),
          )) as ApiResponse<GetProductResponse>;

          patchState(store, {
            loading: false,
            product: response.data,
          });
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async purchaseProduct(payload: PurchaseProductDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.purchaseProduct(payload),
          )) as ApiResponse<any>;

          patchState(store, {
            loading: false,
          });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async topUpInvestment(payload: InvestmentTopUpDto) {
        patchState(store, { loading: true, error: null });

        try {
          await firstValueFrom(portfolioService.topUpInvestment(payload));
          patchState(store, { loading: false });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async validatePurchase(payload: PurchaseProductDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.validatePurchase(payload),
          )) as ApiResponse<ValidatePurchaseResponse>;

          const { authenticationValidatedKey } = response.data as ValidatePurchaseResponse;

          patchState(store, {
            loading: false,
            authenticationValidatedKey,
          });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async sendCodeForPurchase(payload: SendCodeDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.sendCode(payload),
          )) as ApiResponse<{ message: string }>;

          snackbarService.openSnackBar(
            response.data?.message || 'Code sent successfully',
            'success',
          );

          patchState(store, {
            loading: false,
          });
        } catch (error) {
          patchState(store, { loading: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async getInvestments(requestParams: PaginationDto) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getInvestments(requestParams),
          )) as ApiResponse<{ content: GetInvestmentResponse[] }>;

          patchState(store, {
            loading: false,
            investments: response.data?.content as GetInvestmentResponse[],
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async getInvestmentDetails(id: string) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getInvestmentDetails(id),
          )) as ApiResponse<GetInvestmentResponse>;

          patchState(store, {
            loading: false,
            investmentDetails: response.data,
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async getProductCategories(requestParams: any) {
        patchState(store, { loading: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getProductCategories(requestParams),
          )) as ApiResponse<{ content: GetProductCategoriesResponse[] }>;

          patchState(store, {
            loading: false,
            productCategories: response.data?.content as GetProductCategoriesResponse[],
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async getPurchaseQuote(requestParams: PurchaseQuoteRequestDto) {
        patchState(store, { loadingPurchaseQuote: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getPurchaseQuote(requestParams),
          )) as ApiResponse<PurchaseQuoteResponse>;

          patchState(store, {
            loadingPurchaseQuote: false,
            purchaseQuote: response.data,
          });

          return response.data;
        } catch (error) {
          patchState(store, { loadingPurchaseQuote: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async validateLiquidationQuote(requestParams: any) {
        patchState(store, { loadingLiquidationQuote: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.validateLiquidationQuote(requestParams),
          )) as ApiResponse<ValidateLiquidationQuoteResponse>;

          patchState(store, {
            loadingLiquidationQuote: false,
            liquidationQuote: response.data,
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async liquidate(payload: LiquidationDto) {
        patchState(store, { loadingLiquidation: true, error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.liquidate(payload),
          )) as ApiResponse<any>;

          patchState(store, {
            loadingLiquidation: false,
          });

          return response.data;
        } catch (error) {
          patchState(store, { loadingLiquidation: false, error: 'Something went wrong' });
          throw error;
        }
      },

      async getPortfolioSummary() {
        patchState(store, { error: null });

        try {
          const response = (await firstValueFrom(
            portfolioService.getPortfolioSummary(),
          )) as ApiResponse<GetPortfolioSummaryResponse>;

          patchState(store, {
            summary: response.data,
          });

          return response.data;
        } catch (error) {
          patchState(store, { error: 'Something went wrong' });
          throw error;
        }
      },

      async downloadStatement(
        id: string,
        payload: DownloadStatementDto,
      ): Promise<HttpResponse<Blob>> {
        patchState(store, { downloadingStatement: true, error: null });

        const formattedStartDate = moment(payload.startDate).format('YYYY-MM-DD');
        const formattedEndDate = moment(payload.endDate).format('YYYY-MM-DD');

        try {
          const response = (await firstValueFrom(
            portfolioService.downloadPortfolioStatement(id, {
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            }),
          )) as HttpResponse<Blob>;

          const blob = response.body;

          if (!blob) {
            throw new Error('Downloaded statement file is empty');
          }

          DownloadUtil.fileDownload('Portfolio Investment Statement - ', 'pdf', blob);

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
    }),
  ),
);
