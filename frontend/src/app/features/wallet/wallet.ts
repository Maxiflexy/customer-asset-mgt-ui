import {
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import { WalletSummaryCard } from './components/wallet-summary-card/wallet-summary-card';
import {
  CurrencyOption,
  CURRENCIES,
  CustomButton,
  DownloadStatementModal,
  IDownloadStatementModalData,
  IIcon,
  IconService,
  NoContent,
  SectionHeader,
  MODAL_CONFIG,
  PagedRequest,
} from '../../shared';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { WalletStore } from './store/wallet.store';
import { MatDialog } from '@angular/material/dialog';
import { FundWalletModal } from './components/fund-wallet-modal/fund-wallet-modal';
import { KycStore } from '../kyc/shared/store/kyc.store';
import { BaseTableComponent } from '../../shared/components/base-table/base-table-component';
import { TransactionResponse } from './models/transactions.api.model';
import { Subject, takeUntil, finalize, tap } from 'rxjs';
import { mapTransactionsToTransactionList } from './models/transactions.mapper';
import { TransactionList } from './models/transactions.model';
import { TransactionService } from './service/transaction.service';
import { ROUTE_PATHS } from '../../core';
import { Router } from '@angular/router';
import { TransactionDetailsModal } from '../../shared/components/modals/transaction-details-modal/transaction-details-modal';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { WithdrawalEnterAmountModal } from './components/withdrawal-enter-amount-modal/withdrawal-enter-amount-modal';
import { PaginationComponent } from '../../shared/components/pagination/pagination';

@Component({
  selector: 'app-wallet',
  imports: [
    WalletSummaryCard,
    MatIcon,
    MatMenuModule,
    CustomButton,
    SectionHeader,
    NoContent,
    TransactionListComponent,
    PaginationComponent,
  ],
  templateUrl: './wallet.html',
  styleUrl: './wallet.scss',
})
export class Wallet extends BaseTableComponent<TransactionResponse> implements OnInit, OnDestroy {
  private readonly iconService = inject(IconService);
  private readonly dialog = inject(MatDialog);
  private readonly transactionService = inject(TransactionService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  readonly kycStore = inject(KycStore);
  readonly store = inject(WalletStore);

  readonly currencies = CURRENCIES;
  availableBalance = computed(() => {
    const wallet = this.store.wallet();
    return wallet?.availableBalance ?? 0;
  });
  selectedCurrency: CurrencyOption = CURRENCIES[0];
  balanceHidden = false;
  switchingCurrency = false;
  transactions = signal<TransactionList[]>([]);
  requestPayload = new PagedRequest();
  destroy$ = new Subject<void>();
  readonly currencyCode = 'NGN';
  showAllTransactions = false;

  icons: IIcon[] = [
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
      name: 'bank',
      path: 'assets/icons/bank.svg',
    },
    {
      name: 'warning',
      path: 'assets/icons/warning.svg',
    },
    {
      name: 'forward-arrow',
      path: 'assets/icons/forward-arrow.svg',
    },
  ];

  constructor() {
    super();
    this.iconService.registerIcons(this.icons);
    this.pageSize = 5;
    this.paginator.itemsPerPage = 5;

    this.loadDataCallBack = (pageNumber, pageSize) => {
      this.requestPayload.pageNumber = pageNumber;
      this.requestPayload.pageSize = pageSize;

      return this.transactionService.getTransactions(this.requestPayload).pipe(
        takeUntil(this.destroy$),
        finalize(() => this.cdr.markForCheck()),
        tap((res: any) => {
          const data = res?.data?.content;

          if (!data) return;

          this.transactions.set(mapTransactionsToTransactionList(data));
        }),
      ) as any;
    };

    effect(() => {
      const wallet = this.store.wallet();
      if (!wallet) return;
      untracked(() => this.loadData());
    });
  }

  async ngOnInit() {
    try {
      await this.store.getWallets({ currency: this.selectedCurrency.code });
    } catch (error) {
      console.error('Failed to get available balance', error);
    }
  }

  async selectCurrency(currency: CurrencyOption): Promise<void> {
    if (this.switchingCurrency || this.selectedCurrency.code === currency.code) return;
    this.switchingCurrency = true;
    try {
      await this.store.getWallets({ currency: currency.code });
      this.selectedCurrency = currency;
    } catch (error) {
      console.error('Failed to get available balance', error);
    } finally {
      this.switchingCurrency = false;
    }
  }

  onSeeAllTransactions(): void {
    this.showAllTransactions = !this.showAllTransactions;

    this.page = 0;
    this.pageSize = this.showAllTransactions ? 10 : 5;

    this.paginator.itemsPerPage = this.pageSize;
    this.paginator.currentPage = 1;

    this.loadData();
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden = !this.balanceHidden;
  }

  showFundingOptions() {
    this.dialog.open(FundWalletModal, MODAL_CONFIG);
  }

  showWithdrawalAmount() {
    this.dialog.open(WithdrawalEnterAmountModal, MODAL_CONFIG);
  }

  showDownloadStatement() {
    this.dialog.open<DownloadStatementModal, IDownloadStatementModalData>(DownloadStatementModal, {
      ...MODAL_CONFIG,
      data: {
        onDownload: async ({ startDate, endDate }) => {
          await this.store.downloadStatement({ startDate, endDate });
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
