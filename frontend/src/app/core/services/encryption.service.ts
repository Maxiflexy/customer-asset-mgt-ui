import { inject, Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { EncryptionUtils } from '../../shared';
import { EncryptedPayload } from '../models';
import { Buffer } from 'buffer';
import { ApiService } from './api.service';
import { ConfigService } from '../../config.service';

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);

  private rsaKey$: Observable<{ rsaKey: string; delimiter: string }> | null = null;

  /** Fetches (and caches) the RSA key used for request/response encryption. */
  getRsaKey(): Observable<{ rsaKey: string; delimiter: string }> {
    if (this.rsaKey$) {
      return this.rsaKey$;
    }

    const url = this.configService.ROOT_SERVICE_BASE_URL + '/api/v1/sra';

    this.rsaKey$ = this.apiService.getRequestNoAuth(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const rsaKey = response.headers?.get('sra');
        const asq = response.headers?.get('asq');

        if (!rsaKey || !asq) {
          throw new Error('RSA/ASQ key not found in response headers');
        }

        const delimiter = this.decodeDelimiter(asq);
        return { rsaKey, delimiter };
      }),
      shareReplay(1),
      catchError((err) => {
        this.resetRsaKey();
        return throwError(() => err);
      }),
    );

    return this.rsaKey$;
  }

  decodeDelimiter(encoded: string): string {
    const reversed = encoded.split('').reverse().join('');

    const decoded = Buffer.from(reversed, 'base64').toString('utf-8');

    return decoded.split('').reverse().join('');
  }

  resetRsaKey(): void {
    this.rsaKey$ = null;
  }

  encryptBody(request: any, rsaKey: string, delimiter: string): Observable<EncryptedPayload> {
    const jsonString = JSON.stringify(request);
    const escapedJsonString = JSON.stringify(jsonString);
    return from(EncryptionUtils.generateEncryptedRequest(escapedJsonString, rsaKey, delimiter));
  }

  decryptBody(body: string, key: string, rsaKey: string, delimiter: string): Observable<any> {
    if (!body || !key) {
      return throwError(() => new Error('Invalid response format'));
    }

    return from(EncryptionUtils.decryptEncryptedBody(body, key, rsaKey, delimiter)).pipe(
      map((decrypted) => {
        if (decrypted === undefined) {
          throw new Error('Failed to decrypt response body');
        }
        return decrypted;
      }),
    );
  }
}
