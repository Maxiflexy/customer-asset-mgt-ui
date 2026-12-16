import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { EncryptionService } from '../services';
import { REQUIRES_ENCRYPTION, RESPONSE_DECRYPTION } from '../constants';

function isEncryptedPayload(body: unknown): body is { body: string; key: string } {
  return (
    !!body &&
    typeof body === 'object' &&
    'body' in body &&
    'key' in body &&
    !!(body as { body?: string }).body &&
    !!(body as { key?: string }).key
  );
}

export const encryptionInterceptor: HttpInterceptorFn = (req, next) => {
  const encryptionService = inject(EncryptionService);

  const shouldDecryptResponse =
    req.context.get(REQUIRES_ENCRYPTION) || req.context.get(RESPONSE_DECRYPTION);

  if (!shouldDecryptResponse) {
    return next(req);
  }

  const hasBody = req.body !== null && req.body !== undefined;
  const shouldEncryptRequest =
    req.context.get(REQUIRES_ENCRYPTION) && hasBody && !(req.body instanceof FormData);

  return encryptionService.getRsaKey().pipe(
    switchMap(({ rsaKey, delimiter }) => {
      const handleResponse = (outgoingReq: typeof req) =>
        next(outgoingReq).pipe(
          switchMap((event) => {
            if (!(event instanceof HttpResponse)) {
              return of(event);
            }

            if (!isEncryptedPayload(event.body)) {
              return of(event);
            }

            return encryptionService
              .decryptBody(event.body.body, event.body.key, rsaKey, delimiter)
              .pipe(map((decrypted) => event.clone({ body: decrypted })));
          }),
        );

      if (!shouldEncryptRequest) {
        return handleResponse(req);
      }

      return encryptionService.encryptBody(req.body, rsaKey, delimiter).pipe(
        switchMap((encryptedPayload) => {
          const encryptedReq = req.clone({ body: encryptedPayload });
          return handleResponse(encryptedReq);
        }),
      );
    }),
    catchError((error) => {
      encryptionService.resetRsaKey();
      return throwError(() => error);
    }),
  );
};
