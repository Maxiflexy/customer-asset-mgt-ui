export const ONBOARDING_ROUTES = {
  ROOT: 'onboarding',
  WELCOME: 'welcome',
  NEW: 'new',
  EXISTING: 'existing',
};

export const ONBOARDING_NEW_ROUTES = {
  ROOT: ONBOARDING_ROUTES.NEW,
  INFO_VERIFICATION: 'info-verification',
};

export const ONBOARDING_SHARED_ROUTES = {
  SET_PIN: 'set-pin',
  CONFIRM_PIN: 'confirm-pin',
  CREATE_PASSWORD: 'create-password',
};

export const ONBOARDING_EXISTING_ROUTES = {
  ROOT: ONBOARDING_ROUTES.EXISTING,
  ENTER_ACCOUNT_NUMBER: 'enter-account-number',
  COMPLETE_REGISTRATION: 'complete-registration',
  VERIFY_EMAIL: 'verify-email',
  VERIFY_PHONE: 'verify-phone',
};

export const INFO_VERIFICATION_ROUTES = {
  ROOT: ONBOARDING_NEW_ROUTES.INFO_VERIFICATION,
  ENTER_PROFILE_DETAILS: 'enter-profile-details',
  VERIFY_PROFILE_DETAILS: 'verify-profile-details',
};
