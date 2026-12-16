import {
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import {
  BackButton,
  IconService,
  IIcon,
  CustomButton,
  MODAL_CONFIG,
  SectionHeader,
  NoContent,
  PagedRequest,
  DownloadStatementModal,
  IDownloadStatementModalData,
} from '../../../shared';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MoreOptionModal } from './components/more-option-modal/more-option-modal';
import { PlanBalanceCard } from './components/plan-balance-card/plan-balance-card';
import { PlanOptionCard } from './components/plan-option-card/plan-option-card';
import { PlanSummaryCard } from './components/plan-summary-card/plan-summary-card';
import { ActivatedRoute, Router } from '@angular/router';
import { PORTFOLIO_ROUTES, ROUTE_PATHS } from '../../../core';
import {
  AccountStatus,
  PlanStatus,
  ProductCategoryUnit,
  RiskBand,
  PLAN_STATUS_LABEL,
  RISK_BAND_LABEL,
} from '../shared/models/portfolio.model';
import { PortfolioStore } from '../shared/store/portfolio.store';
import { mapInvestmentPlanSummary } from '../shared/models/portfolio.mapper';
import { BaseTableComponent } from '../../../shared/components/base-table/base-table-component';
import { TransactionResponse } from '../../wallet/models/transactions.api.model';
import { TransactionDetailsModal } from '../../../shared/components/modals/transaction-details-modal/transaction-details-modal';
import { NgxPaginationModule } from 'ngx-pagination';
import { takeUntil, finalize, tap, Subject } from 'rxjs';
import { mapTransactionsToTransactionList } from '../../wallet/models/transactions.mapper';
import { TransactionService } from '../../wallet/service/transaction.service';
import { TitleCasePipe } from '@angular/common';
import { TransactionList } from '../../wallet/models/transactions.model';
import { TransactionListComponent } from '../../wallet/components/transaction-list/transaction-list.component';

@Component({
  selector: 'app-investment-details',
  imports: [
    BackButton,
    MatIcon,
    MatButtonModule,
    PlanBalanceCard,
    CustomButton,
    PlanOptionCard,
    PlanSummaryCard,
    TransactionListComponent,
    SectionHeader,
    NoContent,
    NgxPaginationModule,
    TitleCasePipe,
  ],
  templateUrl: './investment-details.html',
  styleUrl: './investment-details.scss',
})
export class InvestmentDetails
  extends BaseTableComponent<TransactionResponse>
  implements OnInit, OnDestroy
{
  private readonly iconService = inject(IconService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transactionService = inject(TransactionService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly store = inject(PortfolioStore);

  icons: IIcon[] = [
    {
      name: 'menu',
      path: 'assets/icons/menu.svg',
    },
    {
      name: 'trend-up',
      path: 'assets/icons/trend-up.svg',
    },
    {
      name: 'wallet-minus',
      path: 'assets/icons/wallet-minus.svg',
    },
    {
      name: 'wallet-add',
      path: 'assets/icons/wallet-add.svg',
    },
    {
      name: 'document-text',
      path: 'assets/icons/document-text.svg',
    },
    {
      name: 'edit-pen',
      path: 'assets/icons/edit-pen.svg',
    },
    {
      name: 'delete',
      path: 'assets/icons/delete.svg',
    },
  ];

  balanceHidden = false;
  autoInvestEnabled = false;

  readonly status: PlanStatus = 'active';
  readonly riskBand: RiskBand = 'medium-high';
  readonly statusLabels = PLAN_STATUS_LABEL;
  readonly riskLabels = RISK_BAND_LABEL;

  readonly assetClassLabel = 'Growth Stocks';
  readonly planBalance = 22_756_706;
  readonly currencyCode = 'NGN';

  readonly performanceChangePercent = 7.5;
  readonly performanceAmount = 3_792_784;

  readonly aboutPlanDescription = 'Growth stocks and high performing equity funds';

  readonly details = computed(() => this.store.investmentDetails());

  readonly summaryItems = computed(() => {
    const details = this.details();
    if (!details) return [];
    return mapInvestmentPlanSummary(details);
  });

  readonly isUnitBased = computed(() => {
    const details = this.details();
    const categoryClass = details?.productDetails?.categoryClass ?? details?.productCategoryClass;
    return categoryClass === ProductCategoryUnit.UNIT_BASED;
  });

  readonly isActive = computed(
    () => String(this.details()?.accountStatus ?? '').toUpperCase() === AccountStatus.ACTIVE,
  );

  readonly showFundPlan = computed(() => this.isUnitBased());
  readonly fundPlanDisabled = computed(
    () => !this.isActive() || !this.details()?.productDetails?.enabled,
  );

  transactions = signal<TransactionList[]>([]);
  requestPayload = new PagedRequest();
  destroy$ = new Subject<void>();

  constructor() {
    super();
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (!id) {
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}`]);
      return;
    }
    this.getTransactions(id);
    await this.getInvestmentDetails(id);
  }

  async getInvestmentDetails(id: string) {
    try {
      await this.store.getInvestmentDetails(id);
    } catch (error) {
      console.error('Failed to get product details', error);
    }
  }

  getTransactions(id: string) {
    this.loadDataCallBack = (pageNumber, pageSize) => {
      this.requestPayload.pageNumber = pageNumber;
      this.requestPayload.pageSize = 5;
      return this.transactionService
        .getTransactions({ ...this.requestPayload, customerInvestmentId: id })
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => this.cdr.markForCheck()),
          tap((res: any) => {
            const data = res?.data?.content;
            if (!data) return;

            this.transactions.set(mapTransactionsToTransactionList(data));
          }),
        ) as any;
    };

    this.loadData();
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden = !this.balanceHidden;
  }

  toggleAutoInvest(): void {
    this.autoInvestEnabled = !this.autoInvestEnabled;
  }

  onWithdraw(): void {
    // Hook into a withdrawal flow / modal here.
    console.log('Withdraw clicked');
  }

  onFundPlan(): void {
    if (!this.isUnitBased() || !this.isActive()) return;

    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${PORTFOLIO_ROUTES.ROOT}/${PORTFOLIO_ROUTES.INVEST.ROOT}/${PORTFOLIO_ROUTES.INVEST.TOP_UP(this.store.investmentDetails()?.id!)}`,
    ]);
  }

  onAboutPlan(): void {
    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${PORTFOLIO_ROUTES.ROOT}/${PORTFOLIO_ROUTES.INVEST.ROOT}/${PORTFOLIO_ROUTES.INVEST.PRODUCT_DETAILS(this.store.investmentDetails()?.productId!)}`,
    ]);
  }

  onPerformanceClick(): void {
    // Hook into a performance-history route here.
    console.log('View performance history clicked');
  }

  onSeeAllTransactions(): void {
    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${PORTFOLIO_ROUTES.ROOT}/${PORTFOLIO_ROUTES.PLAN_TRANSACTIONS(this.store.investmentDetails()?.id!)}`,
    ]);
  }

  showMoreOptions() {
    const id = this.store.investmentDetails()?.id;
    if (!id) return;

    const dialogRef = this.dialog.open<MoreOptionModal, { id: string }>(MoreOptionModal, {
      ...MODAL_CONFIG,
      data: { id },
    });
  }

  showDownloadPortfolioStatement() {
    const id = this.store.investmentDetails()?.id;
    if (!id) return;
    this.dialog.open<DownloadStatementModal, IDownloadStatementModalData>(DownloadStatementModal, {
      ...MODAL_CONFIG,
      data: {
        onDownload: async ({ startDate, endDate }) => {
          await this.store.downloadStatement(id, { startDate, endDate });
        },
      },
    });
  }

  showTransactionDetailsModal(transaction: TransactionList) {
    this.dialog.open<TransactionDetailsModal, { id: string }>(TransactionDetailsModal, {
      ...MODAL_CONFIG,
      data: { id: transaction.id },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
