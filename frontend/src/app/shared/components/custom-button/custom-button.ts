import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { SmSpinner } from '../sm-spinner/sm-spinner';

@Component({
  selector: 'app-custom-button',
  imports: [MatRippleModule, SmSpinner],
  templateUrl: './custom-button.html',
  styleUrl: './custom-button.scss',
})
export class CustomButton {
  @Input() label: string = 'Proceed';
  @Input() loadingLabel: string = 'Loading...';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() extraClass = '';
  @Output() clicked = new EventEmitter<void>();

  onClick() {
    this.clicked.emit();
  }
}
