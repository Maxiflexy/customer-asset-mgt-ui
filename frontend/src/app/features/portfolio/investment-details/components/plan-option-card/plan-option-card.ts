import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomButton } from '../../../../../shared';

@Component({
  selector: 'app-plan-option-card',
  imports: [MatIconModule, CustomButton],
  templateUrl: './plan-option-card.html',
  styleUrl: './plan-option-card.scss',
})
export class PlanOptionCard {
  @Input() title = '';
  @Input() description = '';
  @Input() actionLabel = '';

  @Output() actionClick = new EventEmitter<void>();
}
