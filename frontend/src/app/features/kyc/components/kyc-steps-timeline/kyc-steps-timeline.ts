import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { KycStepMeta } from '../../shared/models/kyc.model';

@Component({
  selector: 'app-kyc-steps-timeline',
  imports: [MatIconModule],
  templateUrl: './kyc-steps-timeline.html',
  styleUrl: './kyc-steps-timeline.scss',
})
export class KycStepsTimeline {
  @Input() steps: KycStepMeta[] = [];
  @Input() currentIndex = 0;

  stepState(index: number): 'done' | 'active' | 'upcoming' {
    if (index < this.currentIndex) return 'done';
    if (index === this.currentIndex) return 'active';
    return 'upcoming';
  }
}
