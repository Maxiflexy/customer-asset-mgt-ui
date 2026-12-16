import { inject, Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { ApiService } from './core';
import { SessionStorageUtil } from './shared/utils/session-storage.util';
import { catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  public ROOT_SERVICE_BASE_URL: string = environment.baseUrl;
  public organizationName: string = '';
  public organizationFullName: string = '';
  public appId: string = '';
  public pKey: string = '';
  public widgetId: string = '';
  public dojahWidgetScriptUrl: string = '';
  public twitterUrl: string = '';
  public instagramUrl: string = '';
  public facebookUrl: string = '';
  public whatsappUrl: string = '';
  public ssSecret: string = '';

  private apiService = inject(ApiService);

  public load(): Promise<boolean> {
    const configFile = environment.production
      ? 'config/runtime-config.json'
      : 'config/config.development.json';

    return new Promise((resolve) => {
      this.apiService
        .getRequestNoAuth<any>(configFile)
        .pipe(catchError(() => of(null)))
        .subscribe((config: any) => {
          if (config) this.applyConfig(config);
          this.setStaticValues();
          SessionStorageUtil.configure(this.ssSecret);
          resolve(true);
        });
    });
  }

  private applyConfig(config: any): void {
    if (config.baseUrl)              this.ROOT_SERVICE_BASE_URL = config.baseUrl;
    if (config.app_id)               this.appId = config.app_id;
    if (config.p_key)                this.pKey = config.p_key;
    if (config.widget_id)            this.widgetId = config.widget_id;
    if (config.organizationName)     this.organizationName = config.organizationName;
    if (config.organizationFullName) this.organizationFullName = config.organizationFullName;
    if (config.dojahWidgetScriptUrl) this.dojahWidgetScriptUrl = config.dojahWidgetScriptUrl;
    if (config.twitterUrl)           this.twitterUrl = config.twitterUrl;
    if (config.instagramUrl)         this.instagramUrl = config.instagramUrl;
    if (config.facebookUrl)          this.facebookUrl = config.facebookUrl;
    if (config.whatsappUrl)          this.whatsappUrl = config.whatsappUrl;
    if (config.ss_secret)            this.ssSecret = config.ss_secret;
  }

  public static ROOT_SERVICE_BASE_URL: string;
  public static organizationName: string;
  public static organizationFullName: string;
  public static dojahWidgetScriptUrl: string;
  public static twitterUrl: string;
  public static instagramUrl: string;
  public static facebookUrl: string;
  public static whatsappUrl: string;

  private setStaticValues(): void {
    ConfigService.ROOT_SERVICE_BASE_URL = this.ROOT_SERVICE_BASE_URL;
    ConfigService.organizationName = this.organizationName;
    ConfigService.organizationFullName = this.organizationFullName;
    ConfigService.dojahWidgetScriptUrl = this.dojahWidgetScriptUrl;
    ConfigService.twitterUrl = this.twitterUrl;
    ConfigService.instagramUrl = this.instagramUrl;
    ConfigService.facebookUrl = this.facebookUrl;
    ConfigService.whatsappUrl = this.whatsappUrl;
  }
}
