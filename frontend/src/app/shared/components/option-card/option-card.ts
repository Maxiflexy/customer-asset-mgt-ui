import { Component, Input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-option-card',
  imports: [MatIcon, RouterLink],
  templateUrl: './option-card.html',
  styleUrl: './option-card.scss',
})
export class OptionCard {
  @Input({ required: true }) title = '';
  @Input({ required: true }) description = '';
  @Input({ required: true }) route = '';
  @Input() disabled = false;
}
