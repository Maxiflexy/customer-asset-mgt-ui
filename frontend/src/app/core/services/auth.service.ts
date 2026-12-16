import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import {
  Complete2FaResetDto,
  InitiateResetPasswordDto,
  LoginDto,
  ResetPasswordDto,
  TwoFaSignInDto,
} from '../models/auth.model';
import { CookieService, StringUtil } from '../../shared';
import { ConfigService } from '../../config.service';
import { StorageKeys } from '../enums';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly cookieService = inject(CookieService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/auth`;

  login(payload: LoginDto) {
    const url = `${this.serviceUrl}/sign-in`;
    return this.apiService.postEncryptedNoAuth<LoginDto>(url, payload);
  }

  isTokenExpired(token: string): boolean {
    try {
      const decodedToken = StringUtil.decodeJWT(token);
      const expiry = decodedToken?.exp;

      if (!expiry) return true;

      return expiry * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  initiateResetPassword(payload: InitiateResetPasswordDto) {
    const url = `${this.serviceUrl}/reset-password/initiate`;
    return this.apiService.postEncryptedNoAuth<InitiateResetPasswordDto>(url, payload);
  }

  resetPassword(payload: ResetPasswordDto) {
    const url = `${this.serviceUrl}/reset-password`;
    return this.apiService.postEncryptedNoAuth<ResetPasswordDto>(url, payload);
  }

  twoFaSignIn(payload: TwoFaSignInDto) {
    const url = `${this.serviceUrl}/2fa-sign-in`;
    return this.apiService.postEncryptedNoAuth<TwoFaSignInDto>(url, payload);
  }

  initiate2FaReset(email: string) {
    const url = `${this.serviceUrl}/initiate-2fa-reset/${encodeURIComponent(email)}`;
    return this.apiService.postEncryptedNoAuth(url, {});
  }

  validate2FaResetCode(email: string, verificationCode: string) {
    const url = `${this.serviceUrl}/validate-2fa-reset-code/${encodeURIComponent(email)}?verificationCode=${encodeURIComponent(verificationCode)}`;
    return this.apiService.getEncryptedRequestNoAuth(url);
  }

  complete2FaReset(payload: Complete2FaResetDto) {
    const url = `${this.serviceUrl}/complete-2fa-reset`;
    return this.apiService.postEncryptedNoAuth<Complete2FaResetDto>(url, payload);
  }

  logout() {
    const url = `${this.serviceUrl}/logout`;
    return this.apiService.postEncryptedAuth(url, {});
  }

  clearSession() {
    this.cookieService.delete(StorageKeys.ACCESS_TOKEN);
    sessionStorage.clear();
  }
}
