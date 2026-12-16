import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../config.service';
import { ApiService } from '../../../core';
import { LogSupportTicket } from '../models/support.api.model';

@Injectable({
  providedIn: 'root',
})
export class SupportService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly supportSettingsUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/support-settings`;
  private readonly supportTicketUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/support-tickets`;

  getSupportSettings() {
    const url = `${this.supportSettingsUrl}`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  logTicket(payload: LogSupportTicket) {
    const url = `${this.supportTicketUrl}`;
    return this.apiService.postEncryptedAuth(url, payload);
  }
}
