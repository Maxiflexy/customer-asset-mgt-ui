import { CurrencyType } from '../../../shared';

export type AnalyticsGranularity = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
export type AnalyticsCurrency = CurrencyType | 'EUR' | 'GBP' | string;

export class AnalyticsRequest {
  from!: string;
  to!: string;
  currency: AnalyticsCurrency = 'NGN';
  granularity: AnalyticsGranularity = 'MONTHLY';

  constructor(obj?: Partial<AnalyticsRequest>) {
    Object.assign(this, obj);
  }
}

export interface AnalyticsSummary {
  /** Claims */
  investmentPurchaseTotal: number;
  investmentPurchaseCount: number;
  /** Payments */
  liquidationTotal: number;
  liquidationCount: number;
  averagePurchaseAmount: number;
  averageLiquidationAmount: number;
  walletFundingTotal: number;
  withdrawalTotal: number;
  totalInflow: number;
  totalOutflow: number;
  netFlow: number;
  totalTransactionCount: number;
  successfulTransactionCount: number;
  transactionSuccessRate: number;

  /** Legacy / UI mapped properties */
  totalClaims?: number;
  totalPayments?: number;
  claimsPercentageChange?: number;
  paymentsPercentageChange?: number;
}

export interface AnalyticsFlow {
  periodStart: string;
  purchases: number;
  liquidations: number;
  walletFunding: number;
  withdrawals: number;
}

export interface AnalyticsGainLossSeriesPoint {
  periodStart: string;
  realisedGainLoss: number;
  unrealisedGainLoss?: number;
  totalGainLoss?: number;
}

export interface AnalyticsGainLoss {
  realisedGainLoss: number;
  unrealisedGainLoss: number;
  totalGainLoss: number;
  series: AnalyticsGainLossSeriesPoint[];
}

export interface AnalyticsCategoryAmount {
  categoryName: string;
  amount: number;
}

export interface AnalyticsCategoryMonthlyBreakdown {
  month: string;
  categories: AnalyticsCategoryAmount[];
}

export interface AnalyticsCurrencyExposure {
  currency: AnalyticsCurrency;
  investmentCount: number;
  amount: number;
  percentage: number;
}

export interface GetAnalyticsResponse {
  from: string;
  to: string;
  currency: AnalyticsCurrency;
  granularity: AnalyticsGranularity;
  summary: AnalyticsSummary;
  flows: AnalyticsFlow[];
  gainLoss: AnalyticsGainLoss;
  aumByCategory: AnalyticsCategoryMonthlyBreakdown[];
  volumeByCategory: AnalyticsCategoryMonthlyBreakdown[];
  volumeShareByCategory: AnalyticsCategoryAmount[];
  currencyExposure: AnalyticsCurrencyExposure[];
}

export interface AnalyticsDataPoint {
  period: string;
  claims: number;
  payments: number;
}

export type ProductCategoryDataPoint = { period: string } & Record<string, number | string>;

export type AnalyticsData = GetAnalyticsResponse & {
  performance?: AnalyticsDataPoint[];
  monthlyBreakdown?: AnalyticsDataPoint[];
};

export interface AnalyticsLabel {
  name: string;
  indicator: 'positive' | 'negative';
}
