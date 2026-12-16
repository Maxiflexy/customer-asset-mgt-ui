import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { CampaignCarousel, IconService, IIcon } from '../../shared';
import { CampaignStore } from '../../shared/stores/campaign';
import { KycStore } from '../kyc/shared/store/kyc.store';
import { KycStatusCard } from './components/kyc-status-card/kyc-status-card';
import { DashboardSummaryCard } from './components/dashboard-summary-card/dashboard-summary-card';
import { DashboardInvestmentCard } from './components/dashboard-investment-card/dashboard-investment-card';
import { SchedulePanel } from './components/schedule-panel/schedule-panel';
import { ProductCard } from '../portfolio/shared/components/product-card/product-card';
import { SectionHeader } from '../../shared/components/section-header/section-header';
import { WalletStore } from '../wallet/store/wallet.store';
import { PortfolioStore } from '../portfolio/shared/store/portfolio.store';
import { ProfileStore } from '../profile/shared/store/profile.store';
import {
  mapInvestmentsToInvestmentRow,
  mapProductsToExploreProducts,
} from '../portfolio/shared/models/portfolio.mapper';
import { CurrencyOption, CURRENCIES, PagedRequest } from '../../shared';
import { ROUTE_PATHS } from '../../core';
import { AccountStatus } from '../portfolio/shared/models/portfolio.model';
import { Router } from '@angular/router';
import { GetInvestmentsDto } from '../portfolio/shared/models/portfolio.api.model';

@Component({
  selector: 'app-dashboard',
  imports: [
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    KycStatusCard,
    DashboardSummaryCard,
    CampaignCarousel,
    DashboardInvestmentCard,
    SchedulePanel,
    ProductCard,
    SectionHeader,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  readonly kycStore = inject(KycStore);
  readonly walletStore = inject(WalletStore);
  readonly portfolioStore = inject(PortfolioStore);
  readonly profileStore = inject(ProfileStore);
  readonly campaignStore = inject(CampaignStore);

  readonly icons: IIcon[] = [
    {
      name: 'front-arrow',
      path: 'assets/icons/front-arrow.svg',
    },
    {
      name: 'add',
      path: 'assets/icons/add.svg',
    },
  ];

  readonly currencies = CURRENCIES;
  selectedCurrency = signal<CurrencyOption>(CURRENCIES[0]);
  balanceHidden = signal(false);

  showKycCard = computed(() => {
    if (this.kycStore.kycStatus() === 'PENDING_APPROVAL') {
      return true;
    }
    return !this.kycStore.isAllKycCompleted();
  });

  readonly accountBalance = computed(() => this.walletStore.wallet()?.availableBalance ?? 0);
  /** Placeholder until a portfolio-total endpoint exists */
  readonly portfolioValue = computed(() => {
    const currencyTotals = this.portfolioStore.summary()?.currencyTotals ?? [];
    return currencyTotals.reduce((total, { totalDepositAmount }) => total + totalDepositAmount, 0);
  });

  readonly suggestedProducts = computed(() =>
    mapProductsToExploreProducts(this.portfolioStore.products() || []),
  );

  readonly investments = computed(() =>
    mapInvestmentsToInvestmentRow(this.portfolioStore.investments() || []),
  );

  readonly campaignBanners = computed(() => this.campaignStore.campaigns());

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit(): Promise<void> {
    try {
      await Promise.all([
        this.walletStore.getWallets({ currency: this.selectedCurrency().code }),
        this.getPortfolioBalance(),
        this.campaignStore.getCampaigns().catch((error) => {
          console.error('Failed to load campaigns', error);
        }),
        this.fetchInvestments(),
        this.fetchProducts(),
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    }
  }

  private async fetchInvestments(): Promise<void> {
    if (this.portfolioStore.investments()) {
      return;
    }
    const pagedRequest = new PagedRequest();
    pagedRequest.pageSize = 5;
    const payload: GetInvestmentsDto = {
      ...pagedRequest,
      accountStatus: AccountStatus.ACTIVE,
    };
    await this.portfolioStore.getInvestments(payload);
  }

  private async fetchProducts(): Promise<void> {
    if (this.portfolioStore.products()) {
      return;
    }
    await this.portfolioStore.getProducts();
  }

  async selectCurrency(currency: CurrencyOption): Promise<void> {
    if (this.selectedCurrency().code === currency.code) {
      return;
    }
    this.selectedCurrency.set(currency);
    try {
      await this.walletStore.getWallets({ currency: currency.code });
    } catch (error) {
      console.error('Failed to get available balance', error);
    }
  }

  async getPortfolioBalance() {
    try {
      await this.portfolioStore.getPortfolioSummary();
    } catch (error) {
      console.error('Error fetching portfolio summary', error);
    }
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden.update((hidden) => !hidden);
  }

  startNewInvestment(): void {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.INVEST.ROOT}`]);
  }

  viewAllInvestments(): void {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.MY_INVESTMENTS}`]);
  }

  viewAllProducts(): void {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.INVEST.ROOT}`]);
  }

  viewSingleInvestment(investmentId: string): void {
    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.INVESTMENT_DETAILS(investmentId)}`,
    ]);
  }

  viewProduct(productId: string): void {
    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.INVEST.PRODUCT_DETAILS(productId)}`,
    ]);
  }
}
