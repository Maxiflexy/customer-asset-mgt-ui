import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpOptions } from '../models';
import { REQUIRES_AUTH, REQUIRES_ENCRYPTION, RESPONSE_DECRYPTION } from '../constants';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);

  getEncryptedRequestAuth(url: string, httpOptions?: HttpOptions) {
    return this.http.get(url, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, true),
    });
  }

  getEncryptedRequestNoAuth(url: string, httpOptions?: HttpOptions) {
    return this.http.get(url, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, false),
    });
  }

  getRequestAuth(url: string, httpOptions?: HttpOptions) {
    return this.http.get(url, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, false).set(REQUIRES_AUTH, true),
    });
  }

  getRequestNoAuth<T>(url: string, httpOptions?: HttpOptions): Observable<HttpResponse<T>> {
    return this.http.get<HttpResponse<T>>(url, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, false).set(REQUIRES_AUTH, false),
    });
  }

  postEncryptedAuth<T>(url: string, payload: T, httpOptions?: HttpOptions) {
    return this.http.post(url, payload, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, true),
    });
  }

  putEncryptedAuth<T>(url: string, payload: T, httpOptions?: HttpOptions) {
    return this.http.put(url, payload, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, true),
    });
  }

  postEncryptedNoAuth<T>(url: string, payload: T, httpOptions?: HttpOptions) {
    return this.http.post(url, payload, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, false),
    });
  }

  postRequestAuth<T>(url: string, payload: T, httpOptions?: HttpOptions) {
    return this.http.post(url, payload, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, false).set(REQUIRES_AUTH, true),
    });
  }

  postRequestNoAuth<T>(url: string, payload: T, httpOptions?: HttpOptions) {
    return this.http.post(url, payload, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, false).set(REQUIRES_AUTH, false),
    });
  }

  deleteEncryptedAuth(url: string, httpOptions?: HttpOptions) {
    return this.http.delete(url, {
      ...httpOptions,
      context: new HttpContext().set(REQUIRES_ENCRYPTION, true).set(REQUIRES_AUTH, true),
    });
  }

  postFormDataAuth(url: string, payload: FormData, httpOptions?: HttpOptions) {
    return this.http.post(url, payload, {
      reportProgress: true,
      observe: 'events',
      ...httpOptions,
      context: new HttpContext()
        .set(REQUIRES_ENCRYPTION, false)
        .set(RESPONSE_DECRYPTION, true)
        .set(REQUIRES_AUTH, true),
    });
  }
}
