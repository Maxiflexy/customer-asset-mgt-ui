import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ROUTE_PATHS } from '../../core';

@Component({
  selector: 'app-referral-redirect',
  imports: [],
  template: '',
})
export class ReferralRedirect implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit() {
    const code = this.route.snapshot.paramMap.get('referralCode') ?? '';
    this.router.navigate(
      [`/${ROUTE_PATHS.ONBOARDING.NEW.INFO_VERIFICATION.ENTER_PROFILE_DETAILS}`],
      { queryParams: { referralCode: code }, replaceUrl: true },
    );
  }
}
