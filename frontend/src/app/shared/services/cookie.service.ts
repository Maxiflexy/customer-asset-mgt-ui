import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CookieService {
  constructor() {}

  /**
   * Get the value of a specific cookie by name
   * @param cname - Cookie name
   * @returns The cookie value or an empty string if not found
   */
  get(cname: string): string {
    const name = cname + '=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i].trim();
      if (c.indexOf(name) === 0) {
        return c.substring(name.length, c.length);
      }
    }
    return '';
  }

  /**
   * Set a cookie
   * @param cname - Cookie name
   * @param cvalue - Cookie value
   * @param exdays - Number of days until the cookie expires
   */
  set(cname: string, cvalue: string, exdays: number): void {
    const d = new Date();
    d.setTime(d.getTime() + exdays * 24 * 60 * 60 * 1000);
    const expires = 'expires=' + d.toUTCString();
    document.cookie = `${cname}=${cvalue}; ${expires}; path=/`;
  }

  /**
   * Clear all cookies for the current application
   */
  clearAppCookies(): void {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      const cookieName = cookie.split('=')[0];
      this.delete(cookieName);
    }
  }

  /**
   * Clear all cookies for the current application by name
   * @param cname - Cookie name to be deleted
   */
  clearCookiesByName(cname: string) {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const [name] = cookie.split('=');
      if (name.trim() === cname) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      }
    }
  }

  /**
   * Delete a specific cookie by name
   * @param cname - Cookie name to be deleted
   */
  delete(cname: string): void {
    document.cookie = `${cname}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
}
