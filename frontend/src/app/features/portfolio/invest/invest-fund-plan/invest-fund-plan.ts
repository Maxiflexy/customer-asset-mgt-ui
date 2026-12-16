import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  BackButton,
  CurrencyType,
  CustomButton,
  CustomInput,
  IconService,
  IIcon,
  MODAL_CONFIG,
  MoneyUtil,
  SmSpinner,
} from '../../../../shared';
import { form } from '@angular/forms/signals';
import { SelectWalletModal } from './components/select-wallet-modal/select-wallet-modal';
import { MatIcon } from '@angular/material/icon';
import {
  PRODUCT_PURCHASE_STORAGE_KEYS,
  ProductCategoryUnit,
  WALLET_FLAG_MAP,
  WalletOption,
} from '../../shared/models/portfolio.model';
import { ROUTE_PATHS } from '../../../../core';
import { SessionStorageUtil } from '../../../../shared/utils/session-storage.util';
import { WalletStore } from '../../../wallet/store/wallet.store';
import { MatError } from '@angular/material/input';
import { PortfolioStore } from '../../shared/store/portfolio.store';
import { PurchaseProductDto } from '../../shared/models/portfolio.api.model';
import {
  InvestEnterPinModal,
  InvestPinDialogData,
} from './components/invest-enter-pin-modal/invest-enter-pin-modal';
import {
  PurchaseQuoteModal,
  PurchaseQuoteModalData,
} from './components/purchase-quote-modal/purchase-quote-modal';
import { KycStore } from '../../../kyc/shared/store/kyc.store';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-invest-fund-plan',
  imports: [BackButton, CustomButton, CustomInput, MatIcon, SmSpinner, MatError],
  templateUrl: './invest-fund-plan.html',
  styleUrl: './invest-fund-plan.scss',
})
export class InvestFundPlan implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  readonly topUpInvestmentId = this.route.snapshot.params['investmentId'] as string | undefined;
  readonly isTopUp = Boolean(this.topUpInvestmentId);
  readonly walletStore = inject(WalletStore);
  readonly portfolioStore = inject(PortfolioStore);
  readonly kycStore = inject(KycStore);

  /** Raw numeric amount for fixed-tenor products. */
  readonly amountField = form(signal<number | null>(null));

  /** Whole-unit quantity for unit-based products. */
  readonly unitsField = form(signal<number | null>(null));

  private destroy$ = new Subject<void>();

  readonly wallets = signal<WalletOption[]>([]);
  icons: IIcon[] = [
    {
      name: 'investment',
      path: 'assets/icons/investment.svg',
    },
  ];

  readonly selectedWallet = signal<WalletOption>({
    code: 'NGN',
    label: 'NGN Wallet',
    flag: 'assets/images/country-flags/nigeria-flag.png',
    balance: '₦0.00',
    balanceAmount: 0,
  });

  readonly planName = signal('');
  readonly customerInvestmentId = signal('');
  canFundPlan = computed(() => this.kycStore.canBuyInvestmentProducts());

  readonly minInvestAmount = signal(0);
  readonly maxInvestAmount = signal(0);

  readonly product = computed(() =>
    this.isTopUp
      ? (this.portfolioStore.investmentDetails()?.productDetails ?? null)
      : this.portfolioStore.product(),
  );
  readonly isUnitBased = computed(
    () => this.product()?.categoryClass === ProductCategoryUnit.UNIT_BASED,
  );
  readonly unitPrice = computed(() => Number(this.product()?.unitPrice) || 0);
  readonly minUnits = computed(() => Number(this.product()?.minimumPurchaseUnit) || 0);
  readonly maxUnits = computed(() => Number(this.product()?.maximumPurchaseUnit) || 0);

  readonly enteredUnits = computed(() => Number(this.unitsField().value()) || 0);

  readonly fundAmount = computed(() => {
    if (!this.isUnitBased()) return this.amountField().value() ?? 0;

    const decimals = this.product()?.decimalPlaces ?? 2;
    return Number((this.enteredUnits() * this.unitPrice()).toFixed(decimals));
  });

  readonly insufficientBalance = computed(() => {
    return this.fundAmount() > this.selectedWallet().balanceAmount;
  });

  readonly inputError = computed(() => {
    if (this.isUnitBased()) {
      const units = this.enteredUnits();
      if (units <= 0) return null;

      const min = this.minUnits();
      const max = this.maxUnits();

      if (min > 0 && units < min) {
        return `Minimum ${min.toLocaleString('en-US')} units`;
      }
      if (max > 0 && units > max) {
        return `Maximum ${max.toLocaleString('en-US')} units`;
      }
      return null;
    }

    if (this.fundAmount() <= 0) return null;

    const amount = this.fundAmount();
    const min = this.minInvestAmount();
    const max = this.maxInvestAmount();

    if (min > 0 && amount < min) {
      return `Minimum investment amount is ${MoneyUtil.formatMoney(min, this.symbol)}`;
    }
    if (max > 0 && amount > max) {
      return `Maximum investment amount is ${MoneyUtil.formatMoney(max, this.symbol)}`;
    }
    return null;
  });

  private requestPayload: PurchaseProductDto = {};

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    const [, productLoaded] = await Promise.all([this.refreshKycProfile(), this.loadProduct()]);

    if (!productLoaded || !this.validatePlanOrRedirect()) return;

    await this.getWallet();
  }

  private async loadProduct(): Promise<boolean> {
    if (this.isTopUp) {
      if (!this.topUpInvestmentId) {
        this.redirectToPortfolio();
        return false;
      }

      try {
        await this.portfolioStore.getInvestmentDetails(this.topUpInvestmentId);
        return true;
      } catch (error) {
        console.error('Failed to load investment details', error);
        this.redirectToPortfolio();
        return false;
      }
    }

    const productId = this.route.snapshot.params['id'];

    if (!productId) {
      this.redirectToPortfolio();
      return false;
    }

    try {
      await this.portfolioStore.getProductDetails(productId);
      return true;
    } catch (error) {
      console.error('Failed to load product details', error);
      this.redirectToPortfolio();
      return false;
    }
  }

  validatePlanOrRedirect(): boolean {
    if (this.isTopUp) {
      const investment = this.portfolioStore.investmentDetails();
      const product = investment?.productDetails;

      if (
        !investment ||
        !product ||
        product.categoryClass !== ProductCategoryUnit.UNIT_BASED ||
        !product.unitPrice ||
        product.unitPrice <= 0
      ) {
        this.redirectToPortfolio();
        return false;
      }

      this.planName.set(investment.investmentLabel);
      this.customerInvestmentId.set(investment.id);
      return true;
    }

    const planName = SessionStorageUtil.getItem(PRODUCT_PURCHASE_STORAGE_KEYS.planName);
    const productId = this.route.snapshot.params['id'];
    const product = this.product();

    if (!planName || !productId || !product) {
      this.redirectToPortfolio();
      return false;
    }

    if (product.categoryClass === ProductCategoryUnit.FIXED_TENOR) {
      const minAmount = SessionStorageUtil.getItem(PRODUCT_PURCHASE_STORAGE_KEYS.minInvestAmt);
      const maxAmount = SessionStorageUtil.getItem(PRODUCT_PURCHASE_STORAGE_KEYS.maxInvestAmt);

      if (!minAmount || !maxAmount) {
        this.redirectToPortfolio();
        return false;
      }

      this.minInvestAmount.set(Number(minAmount));
      this.maxInvestAmount.set(Number(maxAmount));
    } else if (product.categoryClass === ProductCategoryUnit.UNIT_BASED) {
      if (!product.unitPrice || product.unitPrice <= 0) {
        this.redirectToPortfolio();
        return false;
      }
    } else {
      this.redirectToPortfolio();
      return false;
    }

    this.planName.set(planName);
    this.requestPayload.investmentLabel = planName;
    this.requestPayload.productId = productId;
    return true;
  }

  private redirectToPortfolio(): void {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}`]);
  }

  async refreshKycProfile() {
    try {
      await this.kycStore.getKycProfile();
    } catch (error) {
      console.error('Failed to refresh kyc status', error);
    }
  }

  async getWallet() {
    try {
      const response = await this.walletStore.getWallets();
      const walletOptions: WalletOption[] = (response.data ?? []).map((w) => ({
        code: w.currency as CurrencyType,
        label: `${w.currency} Wallet`,
        flag: WALLET_FLAG_MAP[w.currency] ?? '',
        balance: MoneyUtil.formatMoney(w.availableBalance, this.symbol),
        balanceAmount: w.availableBalance,
      }));
      this.wallets.set(walletOptions);
      if (walletOptions.length > 0) {
        this.selectedWallet.set(walletOptions[0]);
      }
    } catch (error) {
      console.error('Failed to load wallets', error);
    }
  }

  get symbol() {
    return this.selectedWallet().code === 'NGN' ? '₦' : '$';
  }

  get formattedFundAmount(): string {
    return MoneyUtil.formatMoney(this.fundAmount(), this.symbol);
  }

  get formattedUnitPrice(): string {
    return MoneyUtil.formatMoney(this.unitPrice(), this.symbol);
  }

  get formattedFundLabel(): string {
    if (!this.isUnitBased() || this.enteredUnits() <= 0) {
      return `Fund ${this.formattedFundAmount}`;
    }

    const units = this.enteredUnits().toLocaleString('en-US');
    const unitLabel = this.enteredUnits() === 1 ? 'unit' : 'units';
    return `Fund ${this.formattedFundAmount} (${units} ${unitLabel})`;
  }

  openWalletSelector(): void {
    const dialogRef = this.dialog.open<SelectWalletModal, WalletOption[]>(SelectWalletModal, {
      ...MODAL_CONFIG,
      data: this.wallets(),
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((wallet) => {
        if (wallet) {
          this.selectedWallet.set(wallet);
        }
      });
  }

  openPurchaseQuote(): void {
    const amount = this.fundAmount();

    const quoteData: PurchaseQuoteModalData = this.isTopUp
      ? {
          customerInvestmentId: this.customerInvestmentId(),
          investmentAmount: amount,
        }
      : {
          productId: this.requestPayload.productId,
          investmentAmount: amount,
        };

    const pinData: InvestPinDialogData = this.isTopUp
      ? {
          isTopUp: true,
          topUpAmount: amount,
          customerInvestmentId: this.customerInvestmentId(),
        }
      : {
          isTopUp: false,
          purchasePayload: {
            ...this.requestPayload,
            investmentAmount: amount,
          },
        };

    const quoteRef = this.dialog.open<PurchaseQuoteModal, PurchaseQuoteModalData, boolean>(
      PurchaseQuoteModal,
      {
        ...MODAL_CONFIG,
        data: quoteData,
      },
    );

    quoteRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) this.openEnterPin(pinData);
    });
  }

  private openEnterPin(data: InvestPinDialogData): void {
    this.dialog.open<InvestEnterPinModal, InvestPinDialogData>(InvestEnterPinModal, {
      ...MODAL_CONFIG,
      data,
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
