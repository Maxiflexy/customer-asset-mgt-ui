import { CurrencyType, PagedRequest } from '../../../../shared';
import {
  AccountClosureReason,
  AccountStatus,
  PortfolioCategoryTotal,
  PortfolioCurrencyTotal,
  ProductCategoryUnit,
  ProductFaq,
  ProductRiskLevel,
} from './portfolio.model';

export interface GetInvestmentResponse {
  id: string;
  accountNumber: string;
  accountBalance: number;
  accountStatus: AccountStatus;
  productId: string;
  productName: string;
  cbaProductFamily: string;
  currency: CurrencyType;
  depositAmount: number;
  maturityAmount?: number;
  maturityDate?: Date;
  annualInterestRate?: number;
  createdAt: Date;
  investmentLabel: string;
  productCategoryName: string;
  productCategoryClass?: ProductCategoryUnit;
  unitsHeld?: number;
  availableBalance?: number;
  iconUrl?: string;
  productDetails: GetProductResponse;
}

export interface ProductInterestRateSlab {
  description?: string;
  fromPeriod?: string;
  annualInterestRate?: number;
}

export interface ProductInterestRateChart {
  chartName?: string;
  description?: string;
  startDate?: string;
  primaryGroupingByAmount?: boolean;
  slabs: ProductInterestRateSlab[];
}

export interface GetProductResponse {
  productId: string;
  productCategoryId: string;
  categoryName: string;
  categoryClass: ProductCategoryUnit;
  iconUrl?: string;
  cbaProductId: string;
  productName: string;
  productCode: string;
  description: string;
  enabled: boolean;
  decimalPlaces: number;
  returnModel?: string;
  currency: CurrencyType;
  redemptionSettlementCycle?: number;
  minimumHoldingPeriod?: number;
  minimumHoldingPeriodUnit?: string;
  cbaMinimumHoldingPeriodId: string;
  eligibleInvestorTypes: string[];
  feeCalculationType?: string;
  feeBillingFrequency?: string;
  managementFeeAmount?: number;
  managementFeeCalculationType?: string;
  managementFeeBillingFrequency?: string;
  performanceFeeAmount?: number;
  minimumDepositAmount?: number;
  maximumDepositAmount?: number;
  minimumDepositTerm?: string;
  cbaMinimumDepositTermFrequencyId: string;
  maximumDepositTerm?: string;
  cbaMaximumDepositTermFrequencyId: string;
  annualInterestRate?: number;
  createdAt: number;
  investmentRiskLevel?: ProductRiskLevel;
  minimumDepositTermUnit?: string;
  maximumDepositTermUnit?: string;
  unitPrice?: number;
  minimumPurchaseUnit?: number;
  maximumPurchaseUnit?: number;
  nominalPurchaseUnit?: number;
  navPricingSchedule?: string;
  faqs?: ProductFaq[];
  interestRateChart?: ProductInterestRateChart;
  hasOpenInvestment?: boolean;
}

export interface PurchaseProductDto {
  investmentLabel?: string;
  productId?: string;
  investmentAmount?: number;
  investmentTerm?: string;
  authenticationValidatedKey?: string;
  authenticationType?: string;
  authenticationKey?: string;
  investmentTermUnit?: string;
}

export interface SendCodeDto {
  authenticationValidatedKey: string;
}

export interface ValidatePurchaseResponse {
  authenticationValidatedKey: string;
  expiresInSeconds: number;
}

export interface GetProductCategoriesResponse {
  productCategoryId: string;
  categoryName: string;
  displayName?: string;
  iconUrl?: string;
  color?: string;
  categoryClass: ProductCategoryUnit;
  enabled: boolean;
  currency: CurrencyType;
  createdAt: string;
  investmentRiskLevel?: ProductRiskLevel;
}

export interface ValidateLiquidationQuoteResponse {
  investmentId: string;
  currency: CurrencyType;
  accountClosureReason: AccountClosureReason;
  depositAmount: number;
  interestAmount: number;
  payoutAmount: number;
  netPayoutAmount: number;
  closeDate: Date;
  canLiquidate: boolean;
}

export interface LiquidationDto {
  customerInvestmentId: string;
  authenticationType?: string;
  authenticationKey?: string;
}

export interface GetInvestmentsDto extends PagedRequest {
  accountStatus: AccountStatus;
}

export interface GetPortfolioSummaryResponse {
  activeInvestmentCount: number;
  currencyTotals: PortfolioCurrencyTotal[];
  categoryTotals: PortfolioCategoryTotal[];
}

export interface DownloadStatementDto {
  startDate: string | Date;
  endDate: string | Date;
  id?: string;
}

export interface InvestmentTopUpDto {
  topUpAmount: number;
  customerInvestmentId: string;
  authenticationType: string;
  authenticationKey: string;
}

export interface PurchaseQuoteRequestDto {
  productId?: string;
  customerInvestmentId?: string;
  investmentAmount: number;
}

export interface PurchaseQuoteResponse {
  customerInvestmentId: string;
  productId: string;
  productName: string;
  currency: CurrencyType;
  investmentAmount: number;
  unitPrice: number;
  units: number;
  managementFeeCalculationType: 'FIXED_AMOUNT'; // is a string type but left it this way so that you can see it
  managementFeeAmount: number;
  managementFeeBillingFrequency: 'AT_PURCHASE'; // is a string type but left it this way so that you can see it
  purchaseManagementFee: number;
  totalDebitAmount: number;
  outstandingPurchaseManagementFee: number;
}
