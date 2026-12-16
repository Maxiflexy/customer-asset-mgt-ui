import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../config.service';
import { ApiService } from '../../core';
import { NameEnquiryDto } from '../models';

@Injectable({
  providedIn: 'root',
})
export class InstitutionService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/transactions`;

  getBanks() {
    const url = `${this.serviceUrl}/banks`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  validateAccount(payload: NameEnquiryDto) {
    const url = `${this.serviceUrl}/name-enquiry`;
    return this.apiService.postEncryptedAuth(url, payload);
  }
}
