import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-promo-banner',
  imports: [MatIconModule],
  templateUrl: './promo-banner.html',
  styleUrl: './promo-banner.scss',
})
export class PromoBanner {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
  @Input() ctaText = '';
  @Input() img = '';

  @Output() ctaClick = new EventEmitter<void>();
  @Output() dismiss = new EventEmitter<void>();

  onCtaClick(): void {
    this.ctaClick.emit();
  }

  onDismiss(event: Event): void {
    event.stopPropagation();
    this.dismiss.emit();
  }
}
