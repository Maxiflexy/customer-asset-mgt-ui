import { inject, Injectable } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { IIcon } from '../models';

@Injectable({
  providedIn: 'root',
})
export class IconService {
  private readonly matIconRegistry = inject(MatIconRegistry);
  private readonly domSanitizer = inject(DomSanitizer);
  private readonly cachedIcons: Map<string, string> = new Map();

  registerIcons(icons: readonly IIcon[]) {
    icons.forEach((icon) => {
      if (this.cachedIcons.has(icon.name)) return;

      const url = this.domSanitizer.bypassSecurityTrustResourceUrl(icon.path);
      this.matIconRegistry.addSvgIcon(icon.name, url);
      this.cachedIcons.set(icon.name, icon.path);
    });
  }
}
