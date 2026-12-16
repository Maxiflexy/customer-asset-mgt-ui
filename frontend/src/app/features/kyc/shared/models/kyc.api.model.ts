import {
  InvestmentObjective,
  InvestmentKnowledge,
  InvestingExperience,
  InvestmentTimeFrame,
} from '../../../portfolio/shared/models/portfolio.model';
import { AnnualIncome, EmploymentStatus, SourceOfInvestmentFunds } from './kyc.model';

export type KycStatus =
  'NOT_STARTED' | 'IN_PROGRESS' | 'PENDING_APPROVAL' | 'MANDATORY_APPROVED' | 'COMPLETED';

export enum NextKycStep {
  IDENTITY_INPUT = 'IDENTITY_INPUT',
  IDENTITY_OTP_VERIFICATION = 'IDENTITY_OTP_VERIFICATION',
  FACE_MATCH = 'FACE_MATCH',
  PERSONAL_INFORMATION_CONFIRMATION = 'PERSONAL_INFORMATION_CONFIRMATION',
  ID_AND_BANK_INFORMATION = 'ID_AND_BANK_INFORMATION',
  INDEMNITY = 'INDEMNITY',
  DATA_PROTECTION_POLICY = 'DATA_PROTECTION_POLICY',
  BACKOFFICE_APPROVAL = 'BACKOFFICE_APPROVAL',
  OPTIONAL_INFORMATION = 'OPTIONAL_INFORMATION',
  EMPLOYMENT_INFORMATION = 'EMPLOYMENT_INFORMATION',
  TAX_INFORMATION = 'TAX_INFORMATION',
  NEXT_OF_KIN_INFORMATION = 'NEXT_OF_KIN_INFORMATION',
  INVESTMENT_EXPERIENCE = 'INVESTMENT_EXPERIENCE',
  COMPLETED = 'COMPLETED',
  // PersonalInformation = 'PersonalInformation',
}

interface BaseUserInfo {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  gender: string;
  title: string;
}

interface BaseKycState {
  kycStatus: KycStatus | string;
  nextKycStep: NextKycStep | string;
  canBuyInvestmentProducts: boolean;
  initialKycCompleted?: boolean;
}

interface KycCompletionFlags {
  identityInputCompleted?: boolean;
  identityOtpVerified?: boolean;
  faceMatchCompleted?: boolean;
  faceMatchStatus?: string;
  faceMatchMessage?: string;
  personalInformationCompleted?: boolean;
  personalInformationConfirmed?: boolean;
  bankInformationCompleted?: boolean;
  idAndBankInformationCompleted?: boolean;
  indemnityCompleted?: boolean;
  dataProtectionPolicyCompleted?: boolean;
  employmentInformationCompleted?: boolean;
  taxInformationCompleted?: boolean;
  nextOfKinCompleted?: boolean;
  investmentExperienceCompleted?: boolean;
  optionalInformationCompleted?: boolean;
}

export interface UpdatePersonalInformationDto extends BaseUserInfo {
  politicallyExposed: boolean | null;
  politicalExposureDetails: string;
}

export interface IDInformationDto {
  meansOfIdentification: string;
  meansOfIdentificationFileId: string;
  idNumber: string;
}

export interface InvestmentExperienceDto {
  investmentObjective: InvestmentObjective;
  investmentKnowledge: InvestmentKnowledge;
  investingExperience: InvestingExperience;
  investmentTimeFrame: InvestmentTimeFrame;
}

export type UpdateIDInformationDto = IDInformationDto;

export type UpdateIdInformationDto = Pick<
  IDInformationDto,
  'meansOfIdentification' | 'meansOfIdentificationFileId' | 'idNumber'
>;

export interface UpdateBankInformationDto {
  bankName: string;
  bankCode: string;
  accountNumber: string;
}

export interface IdentityDto {
  identityType: 'BVN' | 'NIN';
  identityNumber: string;
}

export interface VerifyBvnOtpDto {
  otp: string;
}

export interface UpdateIndemnityDto {
  indemnityFileId: string;
}

export interface UpdateDataProtectionPolicyDto {
  hasReadDataProtectionPolicy: boolean;
}

export interface UpdateEmploymentInformationDto {
  occupation: string;
  employmentStatus: EmploymentStatus | null;
  companyName: string;
  companyAddress: string;
  annualIncome: AnnualIncome | null;
  sourceOfInvestmentFunds: SourceOfInvestmentFunds | null;
  businessName: string;
  annualTurnover: string | null;
  natureOfBusiness: string;
  businessRcNumber: string;
  lastPlaceOfEmployment: string;
  designation: string;
}

export interface UpdateTaxInformationDto {
  residentInNigeria: boolean | null;
  hasTaxIdentificationNumber: boolean | null;
  country: string | null;
  reason: string | null;
  taxIdentificationNumber: string | null;
  clientName: string | null;
  date: string | null;
}

export interface UpdateNextOfKinInformationDto {
  name: string;
  address: string;
  sourceOfIncome: string;
  dateOfBirth: string;
  relationship: string;
  emailAddress: string;
  phoneNumber: string;
}

export interface KycProfileResponse extends BaseUserInfo, BaseKycState, KycCompletionFlags {
  kycId: string;
}

export interface KycStatusResponse extends BaseKycState {
  kycRequired: boolean;
  kycId: string;
}

export interface BvnValidationResponse extends BaseUserInfo, BaseKycState, KycCompletionFlags {
  identityType: string;
  identityNumber: string;
  faceMatchReference?: string;
}

export interface UpdateIDAndBankInformationResponse
  extends BaseUserInfo, BaseKycState, KycCompletionFlags, IDInformationDto {
  kycId: string;
  identityType?: string;
  identityNumber?: string;
  politicallyExposed?: boolean;
  politicalExposureDetails?: string;
}

export interface UpdateIndemnityResponse extends UpdateIDAndBankInformationResponse {
  indemnitySignatureFileId: string;
}

export interface UpdateDataProtectionPolicyResponse extends UpdateIndemnityResponse {
  hasReadDataProtectionPolicy: boolean;
}
