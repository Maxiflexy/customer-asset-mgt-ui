import { Component, effect, inject } from '@angular/core';
import { MenuItem, BackButton, IconService, IIcon } from '../../../shared';
import { NextKycStep } from '../../kyc/shared/models/kyc.api.model';
import { KycUtil } from '../../kyc/shared/util/kyc.util';
import { MenuList } from '../../../shared/components/menu-list/menu-list';
import { KycStore } from '../../kyc/shared/store/kyc.store';

@Component({
  selector: 'app-profile-kyc',
  imports: [MenuList, BackButton],
  templateUrl: './profile-kyc.html',
  styleUrl: './profile-kyc.scss',
})
export class ProfileKyc {
  private readonly iconService = inject(IconService);
  readonly kycStore = inject(KycStore);

  readonly kycItems: MenuItem[] = [
    {
      id: NextKycStep.PERSONAL_INFORMATION_CONFIRMATION,
      icon: 'user-square',
      label: 'Personal data',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.PERSONAL_INFORMATION_CONFIRMATION)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.ID_AND_BANK_INFORMATION,
      icon: 'bank',
      label: 'ID Information',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.ID_AND_BANK_INFORMATION)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.INDEMNITY,
      icon: 'document-text',
      label: 'Indemnity',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.INDEMNITY)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.DATA_PROTECTION_POLICY,
      icon: 'document-text',
      label: 'Privacy Policy',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.DATA_PROTECTION_POLICY)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.EMPLOYMENT_INFORMATION,
      icon: 'briefcase-outline',
      label: 'Employment Information',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.EMPLOYMENT_INFORMATION)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.TAX_INFORMATION,
      icon: 'discount-shape-outline',
      label: 'Tax Information',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.TAX_INFORMATION)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.NEXT_OF_KIN_INFORMATION,
      icon: 'moneys-outline',
      label: 'Next of Kin Information',
      route: `../${KycUtil.resolvePathForStep(NextKycStep.NEXT_OF_KIN_INFORMATION)}`,
      badge: '',
      badgeStatus: 'pending',
    },
    {
      id: NextKycStep.INVESTMENT_EXPERIENCE,
      icon: 'discount-shape-outline',
      label: 'Investment Experience',
      route: `../../portfolio/investment-experience`,
      badge: '',
      badgeStatus: 'pending',
    },
  ];

  readonly icons: IIcon[] = [
    {
      name: 'user-square',
      path: 'assets/icons/user-square.svg',
    },
    {
      name: 'bank',
      path: 'assets/icons/bank.svg',
    },
    {
      name: 'document-text',
      path: 'assets/icons/document-text.svg',
    },
    {
      name: 'briefcase-outline',
      path: 'assets/icons/briefcase-outline.svg',
    },
    {
      name: 'moneys-outline',
      path: 'assets/icons/moneys-outline.svg',
    },
    {
      name: 'discount-shape-outline',
      path: 'assets/icons/discount-shape-outline.svg',
    },
    {
      name: 'profile',
      path: 'assets/icons/profile.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);

    effect(() => {
      const stepCompletionMap: Record<string, boolean> = {
        [NextKycStep.PERSONAL_INFORMATION_CONFIRMATION]:
          this.kycStore.personalInformationCompleted(),
        [NextKycStep.ID_AND_BANK_INFORMATION]: this.kycStore.idAndBankInformationCompleted(),
        [NextKycStep.INDEMNITY]: this.kycStore.indemnityCompleted(),
        [NextKycStep.DATA_PROTECTION_POLICY]: this.kycStore.dataProtectionPolicyCompleted(),
        [NextKycStep.EMPLOYMENT_INFORMATION]: this.kycStore.employmentInformationCompleted(),
        [NextKycStep.TAX_INFORMATION]: this.kycStore.taxInformationCompleted(),
        [NextKycStep.NEXT_OF_KIN_INFORMATION]: this.kycStore.nextOfKinCompleted(),
        [NextKycStep.INVESTMENT_EXPERIENCE]: this.kycStore.investmentExperienceCompleted(),
      };

      this.kycItems.forEach((item) => {
        const isCompleted = !!stepCompletionMap[item.id!];
        item.badge = isCompleted ? 'Submitted' : '';
        item.badgeStatus = isCompleted ? 'submitted' : 'pending';
      });
    });
  }
}
