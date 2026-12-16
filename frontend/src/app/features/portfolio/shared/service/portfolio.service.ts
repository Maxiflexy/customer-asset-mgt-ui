import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../../config.service';
import { ApiService } from '../../../../core';
import {
  InvestmentTopUpDto,
  LiquidationDto,
  PurchaseProductDto,
  PurchaseQuoteRequestDto,
  SendCodeDto,
} from '../models/portfolio.api.model';

@Injectable({
  providedIn: 'root',
})
export class PortfolioService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly productServiceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/products`;
  private readonly investmentServiceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/investments`;

  getProducts(requestParam?: any) {
    const url = `${this.productServiceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: requestParam });
  }

  getProductCategories(requestParams: any) {
    const url = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/product-categories`;
    return this.apiService.getEncryptedRequestAuth(url, { params: requestParams });
  }

  getProductDetails(productId: string) {
    const url = `${this.productServiceUrl}/${productId}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: { productId } });
  }

  purchaseProduct(payload: PurchaseProductDto) {
    const url = `${this.investmentServiceUrl}/purchase`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  getPurchaseQuote(requestParam: PurchaseQuoteRequestDto) {
    const url = `${this.investmentServiceUrl}/purchase/quote`;
    return this.apiService.postEncryptedAuth(url, {}, { params: { ...requestParam } });
  }

  validatePurchase(payload: PurchaseProductDto) {
    const url = `${this.investmentServiceUrl}/purchase/validate`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  sendCode(payload: SendCodeDto) {
    const url = `${this.investmentServiceUrl}/purchase/send-code`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  getInvestments(requestParams: any) {
    const url = `${this.investmentServiceUrl}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: requestParams });
  }

  getInvestmentDetails(id: string) {
    const url = `${this.investmentServiceUrl}/${id}`;
    return this.apiService.getEncryptedRequestAuth(url, { params: { id } });
  }

  validateLiquidationQuote(requestParam: any) {
    const url = `${this.investmentServiceUrl}/liquidate/quote`;
    return this.apiService.postEncryptedAuth(url, {}, { params: requestParam });
  }

  liquidate(payload: LiquidationDto) {
    const url = `${this.investmentServiceUrl}/liquidate`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  topUpInvestment(payload: InvestmentTopUpDto) {
    const url = `${this.investmentServiceUrl}/top-up`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  getPortfolioSummary() {
    const url = `${this.investmentServiceUrl}/portfolio-summary`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  downloadPortfolioStatement(id: string, params: { startDate: string; endDate: string }) {
    const url = `${this.investmentServiceUrl}/${id}/statement`;
    return this.apiService.getRequestAuth(url, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }
}
