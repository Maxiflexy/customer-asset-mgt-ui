import { Component, Input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomCopyButton } from '../../../../../shared';

@Component({
  selector: 'app-secret-code-field',
  imports: [MatIcon, MatTooltipModule, CustomCopyButton],
  templateUrl: './secret-code-field.html',
  styleUrl: './secret-code-field.scss',
})
export class SecretCodeField {
  @Input() label = 'Secret Code';
  @Input() value = '';

  copied = false;
  private copiedTimer?: ReturnType<typeof setTimeout>;

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.value);
      this.copied = true;
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => (this.copied = false), 1500);
    } catch {
      // Clipboard API unavailable/denied — the value is still select-all-able manually.
    }
  }
}
