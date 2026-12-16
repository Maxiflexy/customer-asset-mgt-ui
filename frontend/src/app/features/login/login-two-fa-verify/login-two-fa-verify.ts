import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CustomButton, CustomInput } from '../../../shared';
import { AuthStore, ROUTE_PATHS } from '../../../core';
import { form } from '@angular/forms/signals';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-two-fa-verify',
  imports: [CustomButton, CustomInput, MatIcon, RouterLink],
  templateUrl: './login-two-fa-verify.html',
  styleUrl: './login-two-fa-verify.scss',
})
export class LoginTwoFaVerify implements OnInit {
  private readonly router = inject(Router);
  readonly store = inject(AuthStore);

  readonly recoveryRoute = `/${ROUTE_PATHS.LOGIN.TWO_FA_RECOVERY.ENTER_EMAIL}`;

  readonly codeField = form(signal(''));

  ngOnInit(): void {
    if (!this.store.twoFaReference()) {
      this.router.navigate([ROUTE_PATHS.LOGIN.ROOT]);
    }
  }

  get canSubmit(): boolean {
    const code = this.codeField().value()?.trim() ?? '';
    return code.length === 6 && !this.store.loading();
  }

  async onSubmit(): Promise<void> {
    if (!this.canSubmit) return;

    try {
      const data = await this.store.twoFaSignIn({
        reference: this.store.twoFaReference()!,
        code: Number(this.codeField().value()),
      });

      if (data) {
        this.router.navigate([`/${ROUTE_PATHS.ROOT}`]);
      }
    } catch {
      // error handled by store
    }
  }
}
