import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { IconService, IIcon, MenuItem } from '../../../shared';
import { ToggleSettingConfig } from '../shared/models/profile.models';
import { ProfileHomeToggleRow } from './components/profile-home-toggle-row/profile-home-toggle-row';
import { PROFILE_ROUTES, ROUTE_PATHS } from '../../../core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MenuList } from '../../../shared/components/menu-list/menu-list';
import { ProfileStore } from '../shared/store/profile.store';
import { AvatarComponent } from 'ngx-avatars';
import { AuthStore } from '../../../core';

@Component({
  selector: 'app-profile-home',
  imports: [MatIcon, ProfileHomeToggleRow, RouterLink, MenuList, AvatarComponent],
  templateUrl: './profile-home.html',
  styleUrl: './profile-home.scss',
})
export class ProfileHome {
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);
  private readonly authStore = inject(AuthStore);

  profileDetailsRoute = `./${PROFILE_ROUTES.PROFILE_DETAILS}`;

  readonly icons: IIcon[] = [
    {
      name: 'front-arrow',
      path: 'assets/icons/front-arrow.svg',
    },
    {
      name: 'user-square',
      path: 'assets/icons/user-square.svg',
    },
    {
      name: 'bank',
      path: 'assets/icons/bank.svg',
    },
    {
      name: 'share',
      path: 'assets/icons/share.svg',
    },
    {
      name: 'theme',
      path: 'assets/icons/theme.svg',
    },
    {
      name: 'password-check',
      path: 'assets/icons/password-check.svg',
    },
    {
      name: 'notification',
      path: 'assets/icons/notification.svg',
    },
    {
      name: 'fingerprint',
      path: 'assets/icons/fingerprint.svg',
    },
    {
      name: 'lock',
      path: 'assets/icons/lock.svg',
    },
    {
      name: 'key',
      path: 'assets/icons/key.svg',
    },
    {
      name: 'archive-book',
      path: 'assets/icons/archive-book.svg',
    },
    {
      name: 'support-outline',
      path: 'assets/icons/support-outline.svg',
    },
    {
      name: 'document-text',
      path: 'assets/icons/document-text.svg',
    },
  ];

  readonly personalItems: MenuItem[] = [
    {
      id: 'kyc',
      icon: 'user-square',
      label: 'KYC verification',
      route: `../${ROUTE_PATHS.PROFILE.KYC}`,
    },
    {
      id: 'bank',
      icon: 'bank',
      label: 'Bank details',
      route: `../${ROUTE_PATHS.PROFILE.BANK_DETAILS.ROOT}`,
    },
    {
      id: 'referral',
      icon: 'share',
      label: 'Referral',
      route: `../${ROUTE_PATHS.PROFILE.REFERRAL}`,
    },
    // { id: 'appearance', icon: 'theme', label: 'Change appearance' },
  ];

  readonly securityNavItems: MenuItem[] = [
    {
      id: 'reset-password',
      icon: 'lock',
      label: 'Reset Password',
      route: `../${ROUTE_PATHS.PROFILE.RESET_PASSWORD}`,
    },
    {
      id: 'change-pin',
      icon: 'password-check',
      label: 'Change transaction PIN',
      route: `../${ROUTE_PATHS.PROFILE.CHANGE_PIN}`,
    },
  ];

  toggleSettings: ToggleSettingConfig[] = [
    {
      id: 'notification',
      icon: 'notification',
      label: 'Notification',
      enabled: this.authStore.notificationsEnabled(),
    },
    // { id: 'touch-id', icon: 'fingerprint', label: 'Log in with Touch ID', enabled: true },
    {
      id: '2fa',
      icon: 'key',
      label: 'Enable 2FA',
      enabled: this.authStore.isTwoFaEnabled(),
      selectable: true,
      route: `../${ROUTE_PATHS.PROFILE.TWO_FACTOR_AUTHENTICATION}`,
    },
  ];

  readonly moreItems: MenuItem[] = [
    // { id: 'support', icon: 'support-outline', label: 'Contact Support' },
    { id: 'terms', icon: 'document-text', label: 'Terms and conditions' },
    { id: 'privacy', icon: 'document-text', label: 'Privacy policy' },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  get userFullname() {
    const user = this.store.user();
    if (!user) return '-';
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return fullName || '-';
  }

  async onToggleChange(settingId: string, enabled: boolean) {
    const setting = this.toggleSettings.find((s) => s.id === settingId);

    if (!setting) return;

    switch (settingId) {
      case 'notification':
        await this.togglePushNotification(enabled, setting);
        break;
      case '2fa':
        await this.toggle2Fa(enabled, setting);
        break;
      default:
        setting.enabled = enabled;
        break;
    }
  }

  async togglePushNotification(enabled: boolean, setting: ToggleSettingConfig) {
    try {
      setting.selectable = false;
      await this.store.togglePushNotification({ enabled });
      setting.enabled = enabled;
    } catch (error) {
      console.error('Error toggling push notifications:', error);
      setting.enabled = !enabled;
    } finally {
      setting.selectable = true;
    }
  }

  async toggle2Fa(enabled: boolean, setting: ToggleSettingConfig) {
    if (enabled) {
      if (setting.route) this.router.navigate([setting.route], { relativeTo: this.route });
      return;
    }

    try {
      setting.loading = true;
      await this.store.toggle2Fa(enabled);
      setting.enabled = enabled;
    } catch {
      // toggle snaps back via onToggleChange; no state change needed
    } finally {
      setting.loading = false;
    }
  }

  onSelectItem(item: ToggleSettingConfig): void {
    if (item.route) this.router.navigate([item.route], { relativeTo: this.route });
  }
}
