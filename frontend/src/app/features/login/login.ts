import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthBanner, AuthHeader, BackButton, IconService } from '../../shared';

@Component({
  selector: 'app-login',
  imports: [RouterOutlet, AuthHeader, AuthBanner],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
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
