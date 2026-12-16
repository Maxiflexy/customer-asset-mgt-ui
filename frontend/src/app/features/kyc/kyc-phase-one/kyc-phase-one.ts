import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { BackButton, IconService, IIcon } from '../../../shared';
import { KycMobileHeader } from '../components/kyc-mobile-header/kyc-mobile-header';
import { KycStepsTimeline } from '../components/kyc-steps-timeline/kyc-steps-timeline';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { KycStepMeta, KYC_PHASE_ONE_STEPS } from '../shared/models/kyc.model';

@Component({
  selector: 'app-kyc-phase-one',
  imports: [KycStepsTimeline, RouterModule, KycMobileHeader, BackButton],
  templateUrl: './kyc-phase-one.html',
  styleUrl: './kyc-phase-one.scss',
})
export class KycPhaseOne {
  private readonly router = inject(Router);
  private readonly iconService = inject(IconService);

  readonly steps: KycStepMeta[] = KYC_PHASE_ONE_STEPS;

  icons: IIcon[] = [
    {
      name: 'forward-arrow',
      path: 'assets/icons/forward-arrow.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  private currentSegment = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.getMatchingSegment()),
      startWith(this.getMatchingSegment()),
    ),
    { initialValue: this.getMatchingSegment() },
  );

  currentIndex = computed(() => this.steps.findIndex((s) => s.path === this.currentSegment()));

  private getMatchingSegment(): string {
    const segments = this.router.url.split('?')[0].split('/').filter(Boolean);
    const stepPaths = new Set(this.steps.map((s) => s.path));

    // Walk from the end, return the first segment that matches a known step path
    for (let i = segments.length - 1; i >= 0; i--) {
      if (stepPaths.has(segments[i])) {
        return segments[i];
      }
    }

    return segments.pop() ?? '';
  }
}
