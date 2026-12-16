import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CustomButton } from '../custom-button/custom-button';

@Component({
  selector: 'app-no-content',
  imports: [CustomButton],
  templateUrl: './no-content.html',
  styleUrl: './no-content.scss',
})
export class NoContent {
  @Input({ required: true }) title = '';
  @Input() description = '';
  @Input() buttonText = '';

  @Output() buttonClick = new EventEmitter<void>();

  onClick() {
    this.buttonClick.emit();
  }
}
