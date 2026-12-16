import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { IconService } from '../../../services';
import { IIcon } from '../../../models';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-content-modal',
  imports: [MatIcon],
  templateUrl: './content-modal.html',
  styleUrl: './content-modal.scss',
})
export class ContentModal {
  private readonly iconService = inject(IconService);

  @Input() title = '';
  @Input() showCloseButton = false;
  @Input() showBackButton = false;

  @Output() close = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();

  private readonly icons: IIcon[] = [
    {
      name: 'back-arrow',
      path: 'assets/icons/back-arrow.svg',
    },
    {
      name: 'close',
      path: 'assets/icons/close.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  onCloseClick(): void {
    this.close.emit();
  }

  onBackClick(): void {
    this.back.emit();
  }
}
