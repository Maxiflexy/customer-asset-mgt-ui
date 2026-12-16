import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../config.service';
import { ApiService } from '../../../core';

@Injectable({
  providedIn: 'root',
})
export class FaqService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/faqs`;

  getFaqs() {
    const url = `${this.serviceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url);
  }
}
