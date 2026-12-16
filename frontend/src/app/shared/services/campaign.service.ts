import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../config.service';
import { ApiService } from '../../core';
import { Campaign } from '../models';

@Injectable({
  providedIn: 'root',
})
export class CampaignService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/campaigns`;

  getCampaigns() {
    const url = `${this.serviceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url);
  }
}
