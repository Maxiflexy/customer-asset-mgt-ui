import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core';
import { ConfigService } from '../../config.service';
import { AnalyticsRequest } from '../../features/analytics/models/analytics.model';
import { StringUtil } from '../utils';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/analytics`;

  getAnalytics(request: AnalyticsRequest) {
    const qs = StringUtil.toUrlString(request);
    const url = qs ? `${this.serviceUrl}?${qs}` : this.serviceUrl;
    return this.apiService.getEncryptedRequestAuth(url);
  }
}
