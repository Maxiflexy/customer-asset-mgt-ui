import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { EncryptionService } from '../services';
import { REQUIRES_ENCRYPTION, RESPONSE_DECRYPTION } from '../constants';
import { ERROR_SNACKBAR, SnackBarService, StringUtil } from '../../shared';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const encryptionService = inject(EncryptionService);
  const snackbarService = inject(SnackBarService);

  return next(req).pipe(
    catchError((error: any) => {
      if (error instanceof HttpErrorResponse) {
        let errorBody = error.error;

        if (typeof errorBody === 'string') {
          try {
            errorBody = JSON.parse(errorBody);
          } catch {
            // Keep as string if not JSON
          }
        }

        const isEncrypted =
          errorBody &&
          typeof errorBody === 'object' &&
          'body' in errorBody &&
          'key' in errorBody &&
          !!errorBody.body &&
          !!errorBody.key;

        if (
          isEncrypted ||
          req.context.get(REQUIRES_ENCRYPTION) ||
          req.context.get(RESPONSE_DECRYPTION)
        ) {
          if (isEncrypted) {
            return encryptionService.getRsaKey().pipe(
              switchMap(({ rsaKey, delimiter }) =>
                encryptionService.decryptBody(errorBody.body, errorBody.key, rsaKey, delimiter),
              ),
              switchMap((decryptedError) => {
                const clonedError = new HttpErrorResponse({
                  error: decryptedError,
                  headers: error.headers,
                  status: error.status,
                  statusText: error.statusText,
                  url: error.url ?? undefined,
                });

                const errorMessage = StringUtil.getErrorMessage(clonedError.error);
                snackbarService.openSnackBar(errorMessage, ERROR_SNACKBAR);

                return throwError(() => clonedError);
              }),
              catchError(() => throwError(() => error)),
            );
          }
        }
      }

      return throwError(() => error);
    }),
  );
};
