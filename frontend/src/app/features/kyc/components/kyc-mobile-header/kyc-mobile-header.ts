import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-kyc-mobile-header',
  imports: [],
  templateUrl: './kyc-mobile-header.html',
  styleUrl: './kyc-mobile-header.scss',
})
export class KycMobileHeader {
  @Input() totalSteps = 0;
  @Input() currentIndex = 0;

  @Output() back = new EventEmitter<void>();

  get steps(): number[] {
    return Array.from({ length: this.totalSteps }, (_, i) => i);
  }
}
