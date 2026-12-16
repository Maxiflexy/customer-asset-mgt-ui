import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { AvatarModule } from 'ngx-avatars';
import { HeaderUser } from '../shared/models';
import { IconService, IIcon } from '../../../shared';
import { ProfileStore } from '../../../features/profile/shared/store/profile.store';

@Component({
  selector: 'app-topbar',
  imports: [
    MatIconModule,
    MatToolbarModule,
    MatButtonModule,
    MatBadgeModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    AvatarModule,
  ],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar {
  private readonly iconService = inject(IconService);

  @Input() greetingName = 'there';

  readonly profileStore = inject(ProfileStore);

  @Input() user: HeaderUser = {
    name: 'Managi',
    avatarUrl: 'assets/images/avatars/avatar-sm.png',
  };

  icons: IIcon[] = [
    {
      name: 'menu-toggle',
      path: '/assets/icons/menu-toggle.svg',
    },
    {
      name: 'calendar',
      path: '/assets/icons/calendar.svg',
    },
    {
      name: 'notification',
      path: '/assets/icons/notification.svg',
    },
  ];

  /** Number badge shown on the schedule icon; hidden when 0 */
  @Input() upcomingEventsCount = 0;

  /** Emitted when the hamburger/menu button is clicked */
  @Output() sidebarToggle = new EventEmitter<void>();

  @Output() logout = new EventEmitter<void>();
  @Output() profile = new EventEmitter<void>();

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  onToggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  onLogout(): void {
    this.logout.emit();
  }

  onProfile() {
    this.profile.emit();
  }
}
