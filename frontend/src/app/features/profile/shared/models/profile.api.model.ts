export interface InitiatePasswordResetDto {
  oldPassword: string;
}

export interface CompletePasswordResetDto {
  verificationCode: string;
  newPassword: string;
}

export interface CompletePinResetDto {
  verificationCode: string;
  oldPin: string;
  newPin: string;
}

export interface TogglePushNotificationDto {
  enabled: boolean;
}

export interface UpdateBankAccountDto {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  verificationCode: string;
}

export interface GetProfileResponse {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phoneNumber: string;
  residentialAddress: string;
  nextOfKinName: string;
  profileCompletionPercentage: number;
}

export interface IBankInformationResponse {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  updateRequestStatus: string;
  updateRequestComment: string;
  updateRequestSubmittedAt: string;
  updateRequestReviewedAt: string;
  requestedBankName: string;
  requestedBankCode: string;
  requestedAccountNumber: string;
  requestedAccountName: string;
}



export type { GeneratedSecretResponse } from '../../../../core/models/auth.model';

export interface CompleteSetup2FaDto {
  secret: string;
  code: number;
}

export interface ReferredCustomer {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
}

export interface CustomerReferralsResponse {
  referralCode: string;
  totalReferred: number;
  referredCustomers: {
    content: ReferredCustomer[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  };
}

export interface GetReferralsParams {
  pageNumber?: number;
  pageSize?: number;
}

export interface GetProfilePicture {
  hasProfilePicture: boolean;
  fileId: string;
  contentType: string;
  image: string;
}
