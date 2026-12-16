import { inject, Injectable } from '@angular/core';
import { Observable, of, from, switchMap, tap, catchError, throwError, shareReplay } from 'rxjs';
import { StorageKeys } from '../../core';
import { CookieService } from './cookie.service';
import FingerprintJS from '@fingerprintjs/fingerprintjs';

const FINGERPRINT_COOKIE_TTL_MINUTES = 4320; // 3 days

@Injectable({
  providedIn: 'root',
})
export class FingerPrintService {
  private readonly cookieService = inject(CookieService);

  private readonly fingerprintPromise = FingerprintJS.load();
  private visitorId$: Observable<string> | null = null;

  /**
   * Returns the device fingerprint, preferring the cached cookie value
   * over recomputing it. Safe to call from multiple places concurrently —
   * only one FingerprintJS computation will ever be in flight.
   */
  getDeviceId(): Observable<string> {
    const cached = this.cookieService.get(StorageKeys.FINGER_PRINT);
    if (cached) {
      return of(cached);
    }
    return this.computeVisitorId();
  }

  /** Forces a recompute, bypassing (and refreshing) the cookie. */
  refreshDeviceId(): Observable<string> {
    return this.computeVisitorId();
  }

  private computeVisitorId(): Observable<string> {
    if (!this.visitorId$) {
      this.visitorId$ = from(this.fingerprintPromise).pipe(
        switchMap((fp) => fp.get()),
        switchMap((result) => of(result.visitorId)),
        tap((visitorId) =>
          this.cookieService.set(
            StorageKeys.FINGER_PRINT,
            visitorId,
            FINGERPRINT_COOKIE_TTL_MINUTES,
          ),
        ),
        catchError((err) => {
          this.visitorId$ = null; // allow retry on next call
          return throwError(() => err);
        }),
        shareReplay(1),
      );
    }
    return this.visitorId$;
  }

  /**
   * Best-effort, human-readable device label, e.g. "Windows - Chrome",
   * "iPhone - Safari", "Android - Chrome". Not a unique identifier —
   * pair with getDeviceId() for that. Browsers don't expose real
   * hardware model names (e.g. "MacBook Pro") to web pages.
   */
  getDeviceName(): string {
    const os = this.detectOs();
    const browser = this.detectBrowser();
    return `${os} - ${browser}`;
  }

  private detectOs(): string {
    const uaData = (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData;
    if (uaData?.platform) {
      return uaData.platform; // e.g. "Windows", "macOS", "Android", "Linux"
    }

    const ua = navigator.userAgent;
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/iPad/.test(ua)) return 'iPad';
    if (/Android/.test(ua)) return 'Android';
    if (/Windows/.test(ua)) return 'Windows';
    if (/Macintosh|Mac OS X/.test(ua)) return 'macOS';
    if (/Linux/.test(ua)) return 'Linux';
    return 'Unknown OS';
  }

  private detectBrowser(): string {
    const ua = navigator.userAgent;
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\//.test(ua) || /Opera/.test(ua)) return 'Opera';
    if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) return 'Chrome';
    if (/Firefox\//.test(ua)) return 'Firefox';
    if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return 'Safari';
    return 'Unknown Browser';
  }
}
