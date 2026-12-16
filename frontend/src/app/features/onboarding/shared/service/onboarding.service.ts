import { inject, Injectable, signal } from '@angular/core';
import { ApiService } from '../../../../core/services';
import {
  CompleteOnboardingDto,
  InitiateOnboardingDto,
  IVerifyOtpDto,
} from '../models/onboarding.api.model';
import { ConfigService } from '../../../../config.service';

@Injectable({
  providedIn: 'root',
})
export class OnboardingService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/onboarding`;

  public readonly onboardingData = signal<InitiateOnboardingDto | null>(null);

  initiateOnboarding(payload: InitiateOnboardingDto) {
    const url = `${this.serviceUrl}/initiate`;
    return this.apiService.postEncryptedNoAuth<InitiateOnboardingDto>(url, payload);
  }

  verifyOTP(payload: IVerifyOtpDto, type: 'phone-otp' | 'email-otp') {
    const url = `${this.serviceUrl}/${type}/verify`;
    return this.apiService.postEncryptedNoAuth<IVerifyOtpDto>(url, payload);
  }

  getOnboardingStatus(reference: string) {
    const url = `${this.serviceUrl}/${reference}/status`;
    return this.apiService.getEncryptedRequestNoAuth(url);
  }

  // confirmIdentity(payload: ConfirmIdentity) {
  //   const url = `${this.serviceUrl}/identity/confirm`;
  //   return this.apiService.postEncryptedNoAuth<ConfirmIdentity>(url, payload);
  // }

  completeOnboarding(payload: CompleteOnboardingDto) {
    const url = `${this.serviceUrl}/credentials`;
    return this.apiService.postEncryptedNoAuth<CompleteOnboardingDto>(url, payload);
  }
}
