export interface LoginDto {
  username: string;
  password: string;
  deviceId?: string;
  biometricHash?: string | null;
}

export interface LoginResponse {
  accessToken: string | null;
  expiresIn: string;
  reference: string | null;
  kycRequired: boolean;
  kycStatus: string;
  nextKycStep: string;
  canBuyInvestmentProducts: boolean;
  newDevice: boolean;
  biometricNotSetup: boolean;
  biometricLoginEnabled: boolean;
  notificationsEnabled: boolean;
  twoFaRequired: boolean;
}

export interface TwoFaSignInDto {
  reference: string;
  code: number;
}

export interface InitiateResetPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  email: string;
  verificationCode: string;
  password: string;
}

export interface Complete2FaResetDto {
  email: string;
  verificationCode: string;
  secret: string;
  code: number;
}

/** Returned by 2FA setup and lost-device recovery validate endpoints. */
export interface GeneratedSecretResponse {
  secret: string;
  otpAuthUrl: string;
  qrDataUri: string;
}
