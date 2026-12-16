import { Component, inject, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Location } from '@angular/common';
import { MatAnchor } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IconService } from '../../services';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ROUTE_PATHS } from '../../../core';

@Component({
  selector: 'app-back-button',
  imports: [MatIconModule, MatTooltipModule, MatAnchor],
  templateUrl: './back-button.html',
  styleUrl: './back-button.scss',
})
export class BackButton {
  private readonly location = inject(Location);
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  navRoute = '';

  @Input() title?: string;

  icons = [
    {
      name: 'back-arrow',
      path: 'assets/icons/back-arrow.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);

    this.updateRoute(this.router.url); // set initial value

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => this.updateRoute(e.urlAfterRedirects));
  }

  private updateRoute(url: string) {
    const path = url.split(/[?#]/)[0]; // strip query params and fragment
    this.navRoute = path.split('/').filter(Boolean).at(-1) ?? '';
  }

  goBack() {
    if (this.navRoute === 'create-password') {
      this.router.navigate([`/${ROUTE_PATHS.ONBOARDING.NEW.ROOT}`]);
      return;
    }
    this.location.back();
  }
}
