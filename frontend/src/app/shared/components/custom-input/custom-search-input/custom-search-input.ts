import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { IconService } from '../../../services';

@Component({
  selector: 'app-custom-search-input',
  imports: [MatInputModule, MatIcon],
  templateUrl: './custom-search-input.html',
  styleUrl: './custom-search-input.scss',
})
export class CustomSearchInput {
  private readonly iconService = inject(IconService);

  @Input() placeholder = '';
  @Input() icon = false;
  @Input() disabled = false;

  @Output() valueChange = new EventEmitter<string>();

  private readonly icons = [
    {
      name: 'search',
      path: 'assets/icons/search.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  onValueChange(event: Event) {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}
