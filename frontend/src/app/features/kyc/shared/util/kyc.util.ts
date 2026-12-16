import { ROUTE_PATHS } from '../../../../core';
import { NextKycStep } from '../models/kyc.api.model';

export class KycUtil {
  static resolvePathForStep(nextStep: keyof typeof NextKycStep): string {
    const routeMap: Record<keyof typeof NextKycStep, string> = {
      [NextKycStep.IDENTITY_INPUT]: `../${ROUTE_PATHS.KYC.PHASE_ONE.BVN_OR_NIN_VERIFICATION.SELECT_OPTION}`,
      [NextKycStep.IDENTITY_OTP_VERIFICATION]: `../${ROUTE_PATHS.KYC.PHASE_ONE.BVN_OR_NIN_VERIFICATION.VERIFY_BVN}`,
      [NextKycStep.FACE_MATCH]: `../${ROUTE_PATHS.KYC.PHASE_ONE.FACE_VERIFICATION.INTRO}`,
      [NextKycStep.PERSONAL_INFORMATION_CONFIRMATION]: `../${ROUTE_PATHS.KYC.PHASE_ONE.PERSONAL_INFORMATION}`,
      [NextKycStep.ID_AND_BANK_INFORMATION]: `../${ROUTE_PATHS.KYC.PHASE_ONE.ID_AND_BANK_INFORMATION}`,
      [NextKycStep.INDEMNITY]: `../${ROUTE_PATHS.KYC.PHASE_ONE.INDEMNITY}`,
      [NextKycStep.DATA_PROTECTION_POLICY]: `../${ROUTE_PATHS.KYC.PHASE_ONE.DATA_PROTECTION_POLICY}`,
      [NextKycStep.EMPLOYMENT_INFORMATION]: `../${ROUTE_PATHS.KYC.PHASE_TWO.EMPLOYMENT_INFORMATION}`,
      [NextKycStep.TAX_INFORMATION]: `../${ROUTE_PATHS.KYC.PHASE_THREE.TAX_INFORMATION}`,
      [NextKycStep.NEXT_OF_KIN_INFORMATION]: `../${ROUTE_PATHS.KYC.PHASE_FOUR.NEXT_OF_KIN_INFORMATION}`,
      [NextKycStep.BACKOFFICE_APPROVAL]: ``,
      [NextKycStep.OPTIONAL_INFORMATION]: ``,
      [NextKycStep.INVESTMENT_EXPERIENCE]: ``,
      [NextKycStep.COMPLETED]: ``,
    };

    return routeMap[nextStep] || '';
  }
}
