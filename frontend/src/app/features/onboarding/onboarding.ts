import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { BackButton, AuthHeader, AuthBanner, IconService } from '../../shared';

@Component({
  selector: 'app-onboarding',
  imports: [RouterOutlet, MatIconModule, BackButton, AuthHeader, AuthBanner],
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss',
  host: {
    class: 'flex flex-col flex-1 h-full',
  },
})
export class Onboarding {
  private readonly iconService = inject(IconService);

  private icons = [
    {
      name: 'forward-arrow',
      path: 'assets/icons/forward-arrow.svg',
    },
    {
      name: 'camera',
      path: 'assets/icons/camera.svg',
    },
    {
      name: 'mail',
      path: 'assets/icons/mail.svg',
    },
    {
      name: 'mark-xs',
      path: 'assets/icons/mark-xs.svg',
    },
    {
      name: 'mark-sm',
      path: 'assets/icons/mark-sm.svg',
    },
  ];
  isWelcomePage = false;

  constructor() {
    this.iconService.registerIcons(this.icons);
  }
}
