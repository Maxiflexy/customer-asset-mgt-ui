import { Component, computed, inject } from '@angular/core';
import { IconService, IIcon, MenuItem } from '../../../shared';
import { MenuList } from '../../../shared/components/menu-list/menu-list';
import { ROUTE_PATHS } from '../../../core';
import { SupportStore } from '../store/support.store';

@Component({
  selector: 'app-support-home',
  imports: [MenuList],
  templateUrl: './support-home.html',
  styleUrl: './support-home.scss',
})
export class SupportHome {
  private readonly iconService = inject(IconService);
  readonly store = inject(SupportStore);

  readonly getHelpItems = computed<MenuItem[]>(() => {
    const settings = this.store.supportSettings();
    const phoneNumber = settings?.contact.phoneNumber ?? '';
    const emailAddress = settings?.contact.emailAddress ?? '';

    return [
      {
        id: 'ticket',
        icon: 'ticket',
        label: 'Log a support ticket',
        route: ROUTE_PATHS.SUPPORT.LOG_SUPPORT_TICKET,
      },
      {
        id: 'call',
        icon: 'call',
        label: 'Call a support personnel',
        external: !!phoneNumber,
        link: phoneNumber ? `tel:${phoneNumber}` : undefined,
        target: '_self',
      },
      {
        id: 'email',
        icon: 'mail',
        label: 'Send us an email',
        external: !!emailAddress,
        link: emailAddress ? `mailto:${emailAddress}` : undefined,
        target: '_self',
      },
    ];
  });

  readonly socialItems = computed<MenuItem[]>(() => {
    const links = this.store.supportSettings()?.socialLinks;
    if (!links) return [];

    const items: MenuItem[] = [
      {
        id: 'twitter',
        icon: 'twitter',
        label: 'X (formerly Twitter)',
        external: true,
        link: links.twitter,
        target: '_blank',
      },
      {
        id: 'instagram',
        icon: 'instagram',
        label: 'Instagram',
        external: true,
        link: links.instagram,
        target: '_blank',
      },
      {
        id: 'facebook',
        icon: 'facebook',
        label: 'Facebook',
        external: true,
        link: links.facebook,
        target: '_blank',
      },
      {
        id: 'whatsapp',
        icon: 'whatsapp',
        label: 'Whatsapp',
        external: true,
        link: links.whatsapp,
        target: '_blank',
      },
    ];

    return items.filter((item) => !!item.link);
  });

  icons: IIcon[] = [
    {
      name: 'ticket',
      path: 'assets/icons/ticket.svg',
    },
    {
      name: 'call',
      path: 'assets/icons/call.svg',
    },
    {
      name: 'mail',
      path: 'assets/icons/mail.svg',
    },
    {
      name: 'twitter',
      path: 'assets/icons/twitter.svg',
    },
    {
      name: 'instagram',
      path: 'assets/icons/instagram.svg',
    },
    {
      name: 'facebook',
      path: 'assets/icons/facebook.svg',
    },
    {
      name: 'whatsapp',
      path: 'assets/icons/whatsapp.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }
}
