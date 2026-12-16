import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { BackButton, SnackBarService } from '../../../../shared';
import { CustomButton } from '../../../../shared';
import { TabService } from '../../../../shared';
import { InvestProduct, ProductCategoryUnit } from '../../shared/models/portfolio.model';
import { mapProduct } from '../../shared/models/portfolio.mapper';
import { PORTFOLIO_ROUTES, ROUTE_PATHS, StorageKeys } from '../../../../core';
import { SessionStorageUtil } from '../../../../shared/utils/session-storage.util';
import { PortfolioStore } from '../../shared/store/portfolio.store';
import { TitleCasePipe } from '@angular/common';
import { KycStore } from '../../../kyc/shared/store/kyc.store';

@Component({
  selector: 'app-invest-product-details',
  imports: [BackButton, CustomButton, MatExpansionModule, MatIcon, TitleCasePipe],
  templateUrl: './invest-product-details.html',
  styleUrl: './invest-product-details.scss',
})
export class InvestProductDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackbarService = inject(SnackBarService);
  readonly tabService = inject<TabService<string | null>>(TabService);
  readonly store = inject(PortfolioStore);
  private readonly kycStore = inject(KycStore);

  readonly detailsTabGroupId = 'INVEST_DETAILS';
  readonly product = signal<InvestProduct | null>(null);

  readonly summaryItems = computed(() => this.product()?.summaryItems ?? []);

  canInvest = computed(() => this.kycStore.canBuyInvestmentProducts());

  readonly showInvestButton = computed(
    () => this.store.product()?.hasOpenInvestment !== true,
  );

  async ngOnInit() {
    this.tabService.setTab(this.detailsTabGroupId, 'Summary');

    await this.initProductPage();
  }

  async initProductPage() {
    try {
      const id = this.route.snapshot.params['id'];
      if (!id) {
        this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}`]);
        return;
      }

      await Promise.all([this.store.getProductDetails(id), this.refreshKycProfile()]);
      this.product.set(mapProduct(this.store.product()!));
    } catch (error) {
      console.error('Failed to get product details', error);
    }
  }

  ngOnDestroy(): void {
    this.tabService.setTab(this.detailsTabGroupId, null);
  }

  async refreshKycProfile() {
    try {
      await this.kycStore.getKycProfile();
    } catch (e) {}
  }

  onInvest(): void {
    const product = this.store.product();

    if (!product) {
      this.showPurchaseUnavailable();
      return;
    }

    if (product.hasOpenInvestment) {
      return;
    }

    if (product.categoryClass === ProductCategoryUnit.FIXED_TENOR) {
      if (!product.minimumDepositAmount || !product.maximumDepositAmount) {
        this.showPurchaseUnavailable();
        return;
      }

      SessionStorageUtil.setItem(
        StorageKeys.MIN_INVEST_AMT,
        product.minimumDepositAmount.toString(),
      );
      SessionStorageUtil.setItem(
        StorageKeys.MAX_INVEST_AMT,
        product.maximumDepositAmount.toString(),
      );
    } else if (product.categoryClass === ProductCategoryUnit.UNIT_BASED) {
      if (!product.unitPrice || product.unitPrice <= 0) {
        this.showPurchaseUnavailable();
        return;
      }
    } else {
      this.showPurchaseUnavailable();
      return;
    }

    this.router.navigate([`${PORTFOLIO_ROUTES.INVEST.ENTER_PLAN_NAME(product.productId)}`], {
      relativeTo: this.route.parent,
    });
  }

  private showPurchaseUnavailable(): void {
    this.snackbarService.openSnackBar('This product is not available for purchase yet', 'error');
  }
}
