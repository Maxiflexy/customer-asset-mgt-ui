import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../config.service';
import { ApiService } from '../../../core';
import { InitiateFundWalletDto, WithdrawFundDto } from '../models/wallet.api.model';

@Injectable({
  providedIn: 'root',
})
export class WalletService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/wallets`;

  getWallets(requestParams: any) {
    const url = `${this.serviceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: requestParams });
  }

  initiateWalletFunding(payload: InitiateFundWalletDto) {
    const url = `${this.serviceUrl}/fund`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  withdrawFunds(payload: WithdrawFundDto) {
    const url = `${this.serviceUrl}/withdraw`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  downloadStatement(params: { startDate: string; endDate: string; id: string }) {
    const url = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/wallets/${params.id}/statement`;
    return this.apiService.getRequestAuth(url, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }
}
