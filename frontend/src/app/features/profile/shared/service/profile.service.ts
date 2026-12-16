import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../../config.service';
import { ApiService } from '../../../../core';
import {
  CompletePasswordResetDto,
  CompletePinResetDto,
  CompleteSetup2FaDto,
  GetProfileResponse,
  GetReferralsParams,
  InitiatePasswordResetDto,
  TogglePushNotificationDto,
  UpdateBankAccountDto,
} from '../models/profile.api.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/profile`;
  private readonly twoFaUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/2fa`;
  private readonly referralsUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/referrals`;

  initiatePasswordReset(payload: InitiatePasswordResetDto) {
    const url = `${this.serviceUrl}/change-password/initiate`;
    return this.apiService.postEncryptedAuth<InitiatePasswordResetDto>(url, payload);
  }

  completePasswordReset(payload: CompletePasswordResetDto) {
    const url = `${this.serviceUrl}/change-password/complete`;
    return this.apiService.postEncryptedAuth<CompletePasswordResetDto>(url, payload);
  }

  initiatePinReset() {
    const url = `${this.serviceUrl}/change-pin/initiate`;
    return this.apiService.postEncryptedAuth(url, {});
  }

  completePinReset(payload: CompletePinResetDto) {
    const url = `${this.serviceUrl}/change-pin/complete`;
    return this.apiService.postEncryptedAuth(url, payload);
  }

  togglePushNotification(payload: TogglePushNotificationDto) {
    const url = `${this.serviceUrl}/preferences/notifications`;
    return this.apiService.putEncryptedAuth<TogglePushNotificationDto>(url, payload);
  }

  initiateUpdateBankInformation() {
    const url = `${this.serviceUrl}/bank-information/initiate`;
    return this.apiService.postEncryptedAuth(url, {});
  }

  updateBankInformation(payload: UpdateBankAccountDto) {
    const url = `${this.serviceUrl}/bank-information`;
    return this.apiService.putEncryptedAuth<UpdateBankAccountDto>(url, payload);
  }

  getProfile() {
    const url = `${this.serviceUrl}/me`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  getBankInformation() {
    const url = `${this.serviceUrl}/bank-information`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  setup2Fa() {
    const url = `${this.twoFaUrl}/setup`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  completeSetup2Fa(payload: CompleteSetup2FaDto) {
    const url = `${this.twoFaUrl}/complete-setup`;
    return this.apiService.postEncryptedAuth<CompleteSetup2FaDto>(url, payload);
  }

  toggle2Fa(enabled: boolean) {
    const url = `${this.twoFaUrl}/toggle?enabled=${enabled}`;
    return this.apiService.putEncryptedAuth(url, {});
  }

  getReferrals(params: GetReferralsParams = {}) {
    const query = new URLSearchParams();
    if (params.pageNumber !== undefined) query.set('pageNumber', String(params.pageNumber));
    if (params.pageSize !== undefined) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return this.apiService.getEncryptedRequestAuth(`${this.referralsUrl}${qs ? '?' + qs : ''}`);
  }

  getProfilePicture() {
    const url = `${this.serviceUrl}/picture`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  uploadProfilePicture(file: FormData) {
    const url = `${this.serviceUrl}/picture/upload`;
    return this.apiService.postFormDataAuth(url, file);
  }

  deleteProfilePicture() {
    const url = `${this.serviceUrl}/picture`;
    return this.apiService.deleteEncryptedAuth(url);
  }
}
