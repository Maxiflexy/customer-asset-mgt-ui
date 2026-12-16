import { Component, inject, Input, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ClipboardService } from '../../services';

@Component({
  selector: 'app-custom-copy-button',
  imports: [MatIcon, MatTooltipModule],
  templateUrl: './custom-copy-button.html',
  styleUrl: './custom-copy-button.scss',
})
export class CustomCopyButton {
  readonly clipboardService = inject(ClipboardService);
  @Input() value = '';

  copy() {
    this.clipboardService.copyText(this.value, this.value);
  }
}
