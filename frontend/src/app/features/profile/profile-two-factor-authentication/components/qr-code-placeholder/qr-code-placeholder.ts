import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-qr-code-placeholder',
  imports: [],
  templateUrl: './qr-code-placeholder.html',
  styleUrl: './qr-code-placeholder.scss',
})
export class QrCodePlaceholder {
  @Input() size: 'sm' | 'lg' = 'lg';
}
