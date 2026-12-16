import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../config.service';
import { ApiService } from '../../../core';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly transactionServiceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/transactions`;

  getTransactions(requestParams: any) {
    const url = `${this.transactionServiceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: requestParams });
  }

  getTransactionDetails(id: any) {
    const url = `${this.transactionServiceUrl}/${id}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: id });
  }
}
