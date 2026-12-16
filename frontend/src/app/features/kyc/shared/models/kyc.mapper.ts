import { KycProfileResponse, KycStatus, NextKycStep } from './kyc.api.model';

export function mapKycProfileResponseToState(data: KycProfileResponse) {
  return {
    identityInputCompleted: data?.identityInputCompleted || false,
    faceMatchCompleted: data?.faceMatchCompleted || false,
    personalInformationCompleted: data?.personalInformationCompleted || false,
    bankInformationCompleted: data?.bankInformationCompleted || false,
    idAndBankInformationCompleted: data?.idAndBankInformationCompleted || false,
    indemnityCompleted: data?.indemnityCompleted || false,
    dataProtectionPolicyCompleted: data?.dataProtectionPolicyCompleted || false,
    employmentInformationCompleted: data?.employmentInformationCompleted || false,
    taxInformationCompleted: data?.taxInformationCompleted || false,
    nextOfKinCompleted: data?.nextOfKinCompleted || false,
    investmentExperienceCompleted: data?.investmentExperienceCompleted || false,
    optionalInformationCompleted: data?.optionalInformationCompleted || false,
    canBuyInvestmentProducts: data?.canBuyInvestmentProducts || false,
    nextKycStep: (data?.nextKycStep as NextKycStep) || null,
    kycStatus: (data?.kycStatus as KycStatus) || null,
    kycId: data?.kycId || null,
    phoneNumber: data?.phoneNumber || null,
  };
}
