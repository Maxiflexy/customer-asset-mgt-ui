import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { BackButton, CustomButton, NoContent, PagedRequest, TabService } from '../../../shared';
import { InvestmentListComponent } from '../shared/components/investment-list/investment-list.component';
import { PORTFOLIO_ROUTES } from '../../../core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountStatus, InvestmentRow, InvestmentStatus } from '../shared/models/portfolio.model';
import { PortfolioStore } from '../shared/store/portfolio.store';
import { mapInvestmentsToInvestmentRow } from '../shared/models/portfolio.mapper';
import { PaginationComponent } from '../../../shared/components/pagination/pagination';
import { BaseTableComponent } from '../../../shared/components/base-table/base-table-component';
import { GetInvestmentResponse, GetInvestmentsDto } from '../shared/models/portfolio.api.model';
import { takeUntil, finalize, tap, Subject } from 'rxjs';
import { PortfolioService } from '../shared/service/portfolio.service';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-my-investments',
  imports: [
    BackButton,
    CustomButton,
    InvestmentListComponent,
    NoContent,
    PaginationComponent,
    NgxPaginationModule,
  ],
  templateUrl: './my-investments.html',
  styleUrl: './my-investments.scss',
})
export class MyInvestments
  extends BaseTableComponent<GetInvestmentResponse[]>
  implements OnInit, OnDestroy
{
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly portfolioService = inject(PortfolioService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly tabService = inject<TabService<InvestmentStatus | null>>(TabService);
  readonly store = inject(PortfolioStore);

  readonly tabGroupId = 'MY_INVESTMENTS';
  investmentFilter: InvestmentStatus = 'active';
  investments = signal<InvestmentRow[]>([]);
  requestPayload!: GetInvestmentsDto;
  destroy$ = new Subject<void>();

  private readonly tabStatusMap: Record<InvestmentStatus, AccountStatus> = {
    active: AccountStatus.ACTIVE,
    matured: AccountStatus.MATURED,
    premature_closed: AccountStatus.PREMATURE_CLOSED,
    closed: AccountStatus.CLOSED,
  };

  async ngOnInit() {
    this.selectTab('active');
  }

  async selectTab(tab: InvestmentStatus): Promise<void> {
    this.tabService.setTab(this.tabGroupId, tab);

    const accountStatus = this.tabStatusMap[tab];
    if (!accountStatus) return;

    const pagedRequest = new PagedRequest();
    this.requestPayload = {
      ...pagedRequest,
      accountStatus,
    };

    this.loadDataCallBack = (pageNumber, pageSize) => {
      this.requestPayload.pageNumber = pageNumber;
      this.requestPayload.pageSize = pageSize;
      return this.portfolioService.getInvestments(this.requestPayload).pipe(
        takeUntil(this.destroy$),
        finalize(() => this.cdr.markForCheck()),
        tap((res: any) => {
          const data = res?.data?.content;
          if (!data) return;

          this.investments.set(mapInvestmentsToInvestmentRow(data));
        }),
      ) as any;
    };

    this.loadData();
  }

  viewSingleInvestment(id: string): void {
    this.router.navigate([`../${PORTFOLIO_ROUTES.MY_INVESTMENTS}`, id], { relativeTo: this.route });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
