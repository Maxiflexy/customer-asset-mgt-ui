import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { SidebarNavItem } from '../shared/models';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IconService, IIcon, ThemeService, ThemePreference } from '../../../shared';
import { ROUTE_PATHS } from '../../../core';
import { RouterModule } from '@angular/router';
import { ConfigService } from '../../../config.service';

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSlideToggleModule,
    RouterModule,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly themeService = inject(ThemeService);
  private readonly iconService = inject(IconService);
  private readonly configService = inject(ConfigService);

  @Input() collapsed = false;
  @Input() isMobile = false;
  @Input() darkMode: ThemePreference = 'dark';

  @Input() navItems: SidebarNavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', active: true, route: ROUTE_PATHS.DASHBOARD },
    { label: 'Portfolio', icon: 'portfolio', route: ROUTE_PATHS.PORTFOLIO.ROOT },
    { label: 'Wallet', icon: 'wallet', route: ROUTE_PATHS.WALLET.ROOT },
    { label: 'Analytics', icon: 'insights', route: ROUTE_PATHS.ANALYTICS.ROOT },
    { label: 'Profile', icon: 'person', route: ROUTE_PATHS.PROFILE.ROOT },
    { label: 'Support', icon: 'support', route: ROUTE_PATHS.SUPPORT.ROOT },
    { label: 'FAQ', icon: 'archive-book', route: ROUTE_PATHS.FAQ.ROOT },
  ];

  @Output() navItemSelected = new EventEmitter<SidebarNavItem>();
  @Output() darkModeChange = new EventEmitter<boolean>();
  @Output() logout = new EventEmitter<void>();
  /** Ask the parent (mat-sidenav) to close — used only when isMobile */
  @Output() closeRequested = new EventEmitter<void>();

  readonly logoDark = 'assets/images/logo/logo-dark.svg';
  readonly logoLight = 'assets/images/logo/logo-light.svg';
  readonly logo = 'assets/images/logo/logo.svg';
  get logoAlt() { return this.configService.organizationFullName; }

  icons: IIcon[] = [
    {
      name: 'theme',
      path: '/assets/icons/theme.svg',
    },
    {
      name: 'logout',
      path: '/assets/icons/logout.svg',
    },
  ];

  constructor() {
    this.loadAssets();
  }

  loadAssets() {
    const sidebarIcons = this.navItems.map((item) => ({
      name: item.icon,
      path: `/assets/icons/${item.icon}.svg`,
    }));

    this.iconService.registerIcons([...sidebarIcons, ...this.icons]);
  }

  onSelect(item: SidebarNavItem): void {
    this.navItems.forEach((n) => (n.active = n === item));
    this.navItemSelected.emit(item);
    if (this.isMobile) {
      this.closeRequested.emit();
    }
  }

  onDarkModeToggle(checked: boolean): void {
    this.darkModeChange.emit(checked);
  }

  onLogout(): void {
    this.logout.emit();
  }
}
