import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import {
  BackButton,
  CustomSearchInput,
  PagedRequest,
  NoContent,
  MODAL_CONFIG,
} from '../../../shared';
import { ActivatedRoute, Router } from '@angular/router';
import { ROUTE_PATHS } from '../../../core';
import { BaseTableComponent } from '../../../shared/components/base-table/base-table-component';
import { takeUntil, finalize, tap, Subject } from 'rxjs';
import { mapTransactionsToTransactionList } from '../../wallet/models/transactions.mapper';
import { TransactionService } from '../../wallet/service/transaction.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination';
import { TransactionDetailsModal } from '../../../shared/components/modals/transaction-details-modal/transaction-details-modal';
import { MatDialog } from '@angular/material/dialog';
import { NgxPaginationModule } from 'ngx-pagination';
import { TransactionList } from '../../wallet/models/transactions.model';
import { TransactionListComponent } from '../../wallet/components/transaction-list/transaction-list.component';

@Component({
  selector: 'app-plan-transactions',
  imports: [
    BackButton,
    TransactionListComponent,
    CustomSearchInput,
    PaginationComponent,
    NoContent,
    NgxPaginationModule,
  ],
  templateUrl: './plan-transactions.html',
  styleUrl: './plan-transactions.scss',
})
export class PlanTransactions
  extends BaseTableComponent<TransactionList>
  implements OnInit, OnDestroy
{
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transactionService = inject(TransactionService);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly currencyCode = 'NGN';
  balanceHidden = false;
  requestPayload = new PagedRequest();
  destroy$ = new Subject<void>();
  transactions = signal<TransactionList[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (!id) {
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}`]);
      return;
    }

    this.getTransactions(id);
  }

  getTransactions(id: string) {
    this.loadDataCallBack = (pageNumber, pageSize) => {
      this.requestPayload.pageNumber = pageNumber;
      this.requestPayload.pageSize = pageSize;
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

  showTransactionDetailsModal(transaction: TransactionList) {
    this.dialog.open(TransactionDetailsModal, { ...MODAL_CONFIG, data: { id: transaction.id } });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
