import { Component, inject } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { ConfigService } from '../../../config.service';

@Component({
  selector: 'app-auth-header',
  imports: [],
  templateUrl: './auth-header.html',
  styleUrl: './auth-header.scss',
})
export class AuthHeader {
  readonly themeService = inject(ThemeService);
  private readonly configService = inject(ConfigService);

  readonly logoDark = 'assets/images/logo/logo-dark.svg';
  readonly logoLight = 'assets/images/logo/logo-light.svg';
  get logoAlt() { return this.configService.organizationFullName; }
}
