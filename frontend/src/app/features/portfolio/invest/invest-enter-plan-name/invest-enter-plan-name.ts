import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BackButton, CustomButton, CustomInput } from '../../../../shared';
import { form, maxLength, required, submit } from '@angular/forms/signals';
import { PORTFOLIO_ROUTES, ROUTE_PATHS, StorageKeys } from '../../../../core';
import { SessionStorageUtil } from '../../../../shared/utils/session-storage.util';
import { MatError } from '@angular/material/input';

@Component({
  imports: [BackButton, CustomButton, CustomInput, MatError],
  templateUrl: './invest-enter-plan-name.html',
  styleUrl: './invest-enter-plan-name.scss',
})
export class InvestEnterPlanName implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly planNameForm = form(signal(''), (schemaPath) => {
    required(schemaPath, { message: 'Plan name is required' });
    maxLength(schemaPath, 20);
  });

  private productId = '';

  ngOnInit(): void {
    this.productId = this.route.snapshot.params['id'];
    if (!this.productId) {
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}`]);
      return;
    }
  }

  async continue() {
    await submit(this.planNameForm, async (f) => {
      const name = f().value();
      SessionStorageUtil.setItem(StorageKeys.PRODUCT_PLAN_NAME, name);

      this.router.navigate([PORTFOLIO_ROUTES.INVEST.FUND_PLAN(this.productId)], {
        relativeTo: this.route.parent,
      });
    });
  }
}
