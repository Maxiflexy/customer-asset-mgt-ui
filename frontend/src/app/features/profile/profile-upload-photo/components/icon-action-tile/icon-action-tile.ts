import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-icon-action-tile',
  imports: [MatIcon],
  templateUrl: './icon-action-tile.html',
  styleUrl: './icon-action-tile.scss',
})
export class IconActionTile {
  @Input() icon = '';
  @Input() label = '';
  @Input() variant: 'default' | 'danger' = 'default';
  @Input() circled = false;
  @Input() disabled = false;
  @Output() activate = new EventEmitter<void>();
}
