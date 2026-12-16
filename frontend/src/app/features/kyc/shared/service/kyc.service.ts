import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../../../config.service';
import { ApiService } from '../../../../core';
import {
  IdentityDto,
  InvestmentExperienceDto,
  UpdateBankInformationDto,
  UpdateDataProtectionPolicyDto,
  UpdateEmploymentInformationDto,
  UpdateIdInformationDto,
  UpdateIndemnityDto,
  UpdateNextOfKinInformationDto,
  UpdatePersonalInformationDto,
  UpdateTaxInformationDto,
  VerifyBvnOtpDto,
} from '../models/kyc.api.model';

@Injectable({
  providedIn: 'root',
})
export class KycService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer/kyc`;

  updatePersonalInformation(payload: UpdatePersonalInformationDto) {
    const url = `${this.serviceUrl}/personal-information`;
    return this.apiService.putEncryptedAuth<UpdatePersonalInformationDto>(url, payload);
  }

  getKycProfile() {
    const url = `${this.serviceUrl}/profile`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  getKycStatus() {
    const url = `${this.serviceUrl}/status`;
    return this.apiService.getEncryptedRequestAuth(url);
  }

  updateIdentity(payload: IdentityDto) {
    const url = `${this.serviceUrl}/identity`;
    return this.apiService.putEncryptedAuth<IdentityDto>(url, payload);
  }

  verifyOtp(payload: VerifyBvnOtpDto) {
    const url = `${this.serviceUrl}/identity/otp`;
    return this.apiService.putEncryptedAuth<VerifyBvnOtpDto>(url, payload);
  }

  updateIdInformation(payload: UpdateIdInformationDto) {
    const url = `${this.serviceUrl}/means-of-id`;
    return this.apiService.putEncryptedAuth<UpdateIdInformationDto>(url, payload);
  }

  updateBankInformation(payload: UpdateBankInformationDto) {
    const url = `${this.serviceUrl}/bank-information`;
    return this.apiService.putEncryptedAuth<UpdateBankInformationDto>(url, payload);
  }

  updateIndemnity(payload: UpdateIndemnityDto) {
    const url = `${this.serviceUrl}/indemnity`;
    return this.apiService.putEncryptedAuth<UpdateIndemnityDto>(url, payload);
  }

  updateDataProtectionPolicy(payload: UpdateDataProtectionPolicyDto) {
    const url = `${this.serviceUrl}/data-protection-policy`;
    return this.apiService.putEncryptedAuth<UpdateDataProtectionPolicyDto>(url, payload);
  }

  updateEmploymentInformation(payload: UpdateEmploymentInformationDto) {
    const url = `${this.serviceUrl}/employment-information`;
    return this.apiService.putEncryptedAuth<UpdateEmploymentInformationDto>(url, payload);
  }

  updateTaxInformation(payload: UpdateTaxInformationDto) {
    const url = `${this.serviceUrl}/tax-information`;
    return this.apiService.putEncryptedAuth<UpdateTaxInformationDto>(url, payload);
  }

  updateNextOfKinInformation(payload: UpdateNextOfKinInformationDto) {
    const url = `${this.serviceUrl}/next-of-kin`;
    return this.apiService.putEncryptedAuth<UpdateNextOfKinInformationDto>(url, payload);
  }

  updateInvestmentExperience(payload: InvestmentExperienceDto) {
    const url = `${this.serviceUrl}/investment-experience`;
    return this.apiService.putEncryptedAuth(url, payload);
  }
}
