import { Component, computed, inject, OnDestroy, OnInit } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PortfolioSummaryCard } from './components/portfolio-summary-card/portfolio-summary-card';
import { AssetAllocationCard } from './components/asset-allocation-card/asset-allocation-card';
import {
  CURRENCIES,
  CurrencyOption,
  CurrencyType,
  CustomButton,
  PagedRequest,
  SectionHeader,
  TabService,
  NoContent,
} from '../../../../shared';
import { InvestmentListComponent } from '../../shared/components/investment-list/investment-list.component';
import { ActivatedRoute, Router } from '@angular/router';
import { PORTFOLIO_ROUTES } from '../../../../core';
import { PortfolioStore } from '../../shared/store/portfolio.store';
import {
  AccountStatus,
  DEFAULT_CATEGORY_COLOR,
  InvestmentStatus,
} from '../../shared/models/portfolio.model';
import { mapInvestmentsToInvestmentRow } from '../../shared/models/portfolio.mapper';
import { GetInvestmentsDto } from '../../shared/models/portfolio.api.model';

@Component({
  selector: 'app-portfolio-tab',
  imports: [
    MatIcon,
    MatMenuModule,
    PortfolioSummaryCard,
    AssetAllocationCard,
    CustomButton,
    InvestmentListComponent,
    SectionHeader,
    NoContent,
  ],
  templateUrl: './portfolio-tab.html',
  styleUrl: './portfolio-tab.scss',
})
export class PortfolioTab implements OnInit, OnDestroy {
  readonly tabService = inject<TabService<InvestmentStatus | null>>(TabService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PortfolioStore);

  balanceHidden = false;
  readonly currencies = CURRENCIES;
  selectedCurrency: CurrencyOption = CURRENCIES[0];
  investmentFilter: InvestmentStatus = 'active';

  readonly tabGroupId = 'INVESTMENT';

  private readonly tabStatusMap: Record<string, AccountStatus> = {
    active: AccountStatus.ACTIVE,
    matured: AccountStatus.MATURED,
    premature_closed: AccountStatus.PREMATURE_CLOSED,
    closed: AccountStatus.CLOSED,
  };

  readonly summaryCards = computed(() => {
    const currencyTotals = this.store.summary()?.currencyTotals ?? [];
    const ngnPortfolio = currencyTotals.find(({ currency }) => currency === 'NGN');

    return [
      {
        title: 'Total Portfolio Value',
        totalValue: currencyTotals.reduce(
          (total, { totalDepositAmount }) => total + totalDepositAmount,
          0,
        ),
        changePercent: 0,
        showInsightsLink: true,
        badgeInHeader: false,
      },
      {
        title: 'NGN Portfolio',
        totalValue: ngnPortfolio?.totalDepositAmount ?? 0,
        changePercent: 0,
        showInsightsLink: false,
        badgeInHeader: true,
      },
      {
        title: 'USD Portfolio',
        totalValue: 0,
        changePercent: 0,
        showInsightsLink: false,
        badgeInHeader: true,
      },
    ];
  });

  readonly allocation = computed(() => {
    const totals = this.store.summary()?.categoryTotals ?? [];
    const grandTotal = totals.reduce((sum, { totalDepositAmount }) => sum + totalDepositAmount, 0);
    if (grandTotal <= 0) {
      return [];
    }

    return totals
      .filter(({ totalDepositAmount }) => totalDepositAmount > 0)
      .map(({ categoryName, totalDepositAmount, color }) => ({
        label: categoryName,
        color: color || DEFAULT_CATEGORY_COLOR,
        percentage: Math.round((totalDepositAmount / grandTotal) * 1000) / 10,
      }))
      .sort((a, b) => b.percentage - a.percentage);
  });

  investments = computed(() => {
    const investments = this.store.investments();
    if (!investments || investments.length === 0) {
      return [];
    }

    return mapInvestmentsToInvestmentRow(investments);
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([this.getPortfolioSummary(), this.selectTab('active')]);
  }

  async selectTab(tab: InvestmentStatus): Promise<void> {
    this.tabService.setTab(this.tabGroupId, tab);

    const accountStatus = this.tabStatusMap[tab];
    if (!accountStatus) return;

    try {
      const pagedRequest = new PagedRequest();
      pagedRequest.pageSize = 5;
      const payload: GetInvestmentsDto = {
        ...pagedRequest,
        accountStatus,
      };

      await this.store.getInvestments(payload);
    } catch (error) {}
  }

  async getPortfolioSummary() {
    try {
      await this.store.getPortfolioSummary();
    } catch (error) {
      console.error('Error fetching portfolio summary', error);
    }
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden = !this.balanceHidden;
  }

  selectCurrency(currency: CurrencyOption): void {
    this.selectedCurrency = currency;
  }

  viewSingleInvestment(id: string): void {
    this.router.navigate([`../${PORTFOLIO_ROUTES.MY_INVESTMENTS}`, id], { relativeTo: this.route });
  }

  viewAllInvestments() {
    this.router.navigate([`../${PORTFOLIO_ROUTES.MY_INVESTMENTS}`], { relativeTo: this.route });
  }

  getCurrencyCode(): CurrencyType {
    return this.selectedCurrency.code;
  }

  getSummaryCurrencyCode(index: number): CurrencyType {
    return index === 2 ? 'USD' : this.selectedCurrency.code;
  }

  ngOnDestroy(): void {
    this.tabService.setTab(this.tabGroupId, null);
  }
}
