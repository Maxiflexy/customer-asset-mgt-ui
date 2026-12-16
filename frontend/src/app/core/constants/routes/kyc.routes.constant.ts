export const KYC_ROUTES = {
  ROOT: 'kyc',
  PHASE_ONE: 'phase-one',
  PHASE_TWO: 'phase-two',
  PHASE_THREE: 'phase-three',
  PHASE_FOUR: 'phase-four',
};

export const KYC_PHASE_ONE_ROUTES = {
  ROOT: KYC_ROUTES.PHASE_ONE,
  BVN_OR_NIN_VERIFICATION: {
    ROOT: 'bvn-or-nin-verification',
    SELECT_OPTION: 'select-option',
    ENTER_BVN: 'enter-bvn',
    VERIFY_BVN: 'verify-bvn',
  },
  FACE_VERIFICATION: {
    ROOT: 'face-verification',
    INTRO: 'intro',
    SCAN: 'scan',
  },
  PERSONAL_INFORMATION: 'personal-information',
  ID_AND_BANK_INFORMATION: 'id-and-bank-information',
  INDEMNITY: 'indemnity',
  DATA_PROTECTION_POLICY: 'data-protection-policy',
};

export const KYC_PHASE_TWO_ROUTES = {
  ROOT: KYC_ROUTES.PHASE_TWO,
  EMPLOYMENT_INFORMATION: 'employment-information',
};

export const KYC_PHASE_THREE_ROUTES = {
  ROOT: KYC_ROUTES.PHASE_THREE,
  TAX_INFORMATION: 'tax-information',
};

export const KYC_PHASE_FOUR_ROUTES = {
  ROOT: KYC_ROUTES.PHASE_FOUR,
  NEXT_OF_KIN_INFORMATION: 'next-of-kin-information',
};
