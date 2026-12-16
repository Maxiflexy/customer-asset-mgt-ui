import { Component, computed, inject, input, Input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { KycStatus, NextKycStep } from '../../../kyc/shared/models/kyc.api.model';
import { ActivatedRoute, Router } from '@angular/router';
import { KycUtil } from '../../../kyc/shared/util/kyc.util';
import { KycStore } from '../../../kyc/shared/store/kyc.store';

@Component({
  selector: 'app-kyc-status-card',
  imports: [MatIcon],
  templateUrl: './kyc-status-card.html',
  styleUrl: './kyc-status-card.scss',
})
export class KycStatusCard {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly kycStore = inject(KycStore);

  get showNavigationBtn(): boolean {
    const isPending =
      this.kycStore.kycStatus() === 'PENDING_APPROVAL' ||
      this.kycData.kycStatus === 'PENDING_APPROVAL';
    return !isPending;
  }

  @Input() kycData: { nextStep: keyof typeof NextKycStep | null; kycStatus: KycStatus | null } = {
    nextStep: null,
    kycStatus: null,
  };

  readonly profileCompletionPercentage = input(0);

  @Input() loading = false;

  readonly progress = computed(() => {
    const value = Number(this.profileCompletionPercentage());
    if (!Number.isFinite(value)) return 0;
    return Math.min(100, Math.max(0, Math.round(value)));
  });

  readonly stepPrefix = computed(() => {
    if (this.kycStore.kycStatus() === 'PENDING_APPROVAL') return '';

    switch (this.kycStore.currentKycPhase()) {
      case 'PHASE_ONE':
        return '1/4:';
      case 'PHASE_TWO':
        return '2/4:';
      case 'PHASE_THREE':
        return '3/4:';
      case 'PHASE_FOUR':
        return '4/4:';
      default:
        return '';
    }
  });

  KYC_PHASE_ONE = {
    title: 'Complete KYC ⚠️',
    description: 'Complete your account registration',
  };

  KYC_PHASE_TWO = {
    title: 'Next step ⚠️',
    description: 'Provide your employment details',
  };

  KYC_PHASE_THREE = {
    title: 'Another step for you ⚠️',
    description: 'Provide your Tax information',
  };

  KYC_PHASE_FOUR = {
    title: 'Final step ⚠️',
    description: 'Provide your Next-of-kin information',
  };

  KYC_PENDING_APPROVAL = {
    title: 'Verification Pending ⏳',
    description: 'Your KYC documents are currently under review.',
  };

  readonly cardInformation = computed(() => {
    if (
      this.kycStore.kycStatus() === 'PENDING_APPROVAL' ||
      this.kycData.kycStatus === 'PENDING_APPROVAL'
    ) {
      return this.KYC_PENDING_APPROVAL;
    }

    const phase = this.kycStore.currentKycPhase();
    if (phase === 'PHASE_ONE') {
      return this.KYC_PHASE_ONE;
    }
    if (phase === 'PHASE_TWO') {
      return this.KYC_PHASE_TWO;
    }
    if (phase === 'PHASE_THREE') {
      return this.KYC_PHASE_THREE;
    }
    if (phase === 'PHASE_FOUR') {
      return this.KYC_PHASE_FOUR;
    }

    return null;
  });

  get ui_NextStep() {
    const nextStep = this.kycStore.activeNextKycStep() || this.kycData.nextStep;
    return nextStep ? nextStep.replace(/_/g, ' ').toLowerCase() : '';
  }

  navigateToNextStep() {
    const nextStep = this.kycStore.activeNextKycStep() || this.kycData.nextStep;

    if (!nextStep) {
      return;
    }

    const route = KycUtil.resolvePathForStep(nextStep);

    if (route) {
      this.router.navigate([route], { relativeTo: this.route });
    }
  }
}
