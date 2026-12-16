import { Component, inject } from '@angular/core';
import { AuthHeader, BackButton, AuthBanner, IconService } from '../../shared';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  imports: [AuthHeader, BackButton, AuthBanner, RouterOutlet],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
  private readonly iconService = inject(IconService);

  private icons = [
    {
      name: 'forward-arrow',
      path: 'assets/icons/forward-arrow.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }
}
