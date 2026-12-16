export interface InitiateOnboardingDto {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  referralCode: string;
}

export interface IVerifyOtpDto {
  reference: string;
  otp: string;
}

export interface OnboardingStatusResponse {
  details: {
    firstName: 'John';
    lastName: 'Adamu';
    middleName: 'Doe';
    phoneNumber: '07012345678';
    email: 'patricksz@ptnstudio.vn';
    dateOfBirth: '2000-05-01';
    gender: 'Male';
  };
  reference: string;
  status:
    | 'PHONE_OTP_SENT'
    | 'PHONE_VERIFIED'
    | 'FACE_VERIFIED'
    | 'IDENTITY_DETAILS_CONFIRMED'
    | 'EMAIL_OTP_SENT'
    | 'EMAIL_VERIFIED'
    | 'COMPLETED';
}

export interface CompleteOnboardingDto {
  reference: string;
  password: string;
  pin: string;
  deviceId: string;
  deviceName: string;
  ipAddress?: string;
  deviceType: 'WEB';
  latitude?: string;
  longitude?: string;
}
