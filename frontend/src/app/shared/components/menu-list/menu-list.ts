import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { IIcon, MenuItem } from '../../models';
import { MatIcon } from '@angular/material/icon';
import { IconService } from '../../services';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-menu-list',
  imports: [MatIcon, RouterModule],
  templateUrl: './menu-list.html',
  styleUrl: './menu-list.scss',
})
export class MenuList {
  private readonly iconService = inject(IconService);
  @Input() title = '';
  @Input() items: MenuItem[] = [];
  @Input() loading = false;

  @Output() itemSelected = new EventEmitter<MenuItem>();

  icons: IIcon[] = [
    {
      name: 'front-arrow-2',
      path: 'assets/icons/front-arrow-2.svg',
    },
    {
      name: 'export',
      path: 'assets/icons/export.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }
}
