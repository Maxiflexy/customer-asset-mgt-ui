import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-profile-home-toggle-row',
  imports: [MatIcon, MatSlideToggleModule],
  templateUrl: './profile-home-toggle-row.html',
  styleUrl: './profile-home-toggle-row.scss',
})
export class ProfileHomeToggleRow {
  @Input() icon = '';
  @Input() label = '';
  @Input() checked = false;
  @Input() selectable = false;
  @Input() disabled = false;

  @Output() checkedChange = new EventEmitter<boolean>();
  @Output() itemSelected = new EventEmitter<void>();

  onRowClick(): void {
    if (this.selectable) {
      this.itemSelected.emit();
    }
  }

  onToggleClick(event: Event): void {
    event.stopPropagation();
  }

  onToggleChange(event: MatSlideToggleChange): void {
    // Snap back to current state — parent decides when to commit the change
    event.source.checked = this.checked;
    this.checkedChange.emit(event.checked);
  }
}
