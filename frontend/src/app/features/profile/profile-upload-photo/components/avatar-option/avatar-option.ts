import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-avatar-option',
  imports: [MatIcon],
  templateUrl: './avatar-option.html',
  styleUrl: './avatar-option.scss',
})
export class AvatarOption {
  @Input() selected = false;

  @Output() select = new EventEmitter<void>();
}
