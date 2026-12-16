import { ApiResponse } from '../../../../core/models';
import { KycStatus, NextKycStep } from '../models/kyc.api.model';

export interface KycState {
  loading: boolean;
  error: string | null;
  phoneNumber: string | null;
  response: ApiResponse<any> | null;
  nextKycStep: NextKycStep | null;
  kycStatus: KycStatus | null;
  canBuyInvestmentProducts: boolean;
  kycId: string | null;
  identityInputCompleted: boolean;
  faceMatchCompleted: boolean;
  personalInformationCompleted: boolean;
  bankInformationCompleted: boolean;
  idAndBankInformationCompleted: boolean;
  indemnityCompleted: boolean;
  dataProtectionPolicyCompleted: boolean;
  employmentInformationCompleted: boolean;
  taxInformationCompleted: boolean;
  nextOfKinCompleted: boolean;
  investmentExperienceCompleted: boolean;
  optionalInformationCompleted: boolean;
}

export const initialState: KycState = {
  loading: false,
  error: null,
  phoneNumber: null,
  response: null,
  nextKycStep: null,
  kycStatus: null,
  canBuyInvestmentProducts: false,
  kycId: null,
  identityInputCompleted: false,
  faceMatchCompleted: false,
  personalInformationCompleted: false,
  bankInformationCompleted: false,
  idAndBankInformationCompleted: false,
  indemnityCompleted: false,
  dataProtectionPolicyCompleted: false,
  employmentInformationCompleted: false,
  taxInformationCompleted: false,
  nextOfKinCompleted: false,
  investmentExperienceCompleted: false,
  optionalInformationCompleted: false,
};
