import { StorageKeys } from '../../../../core';
import { CurrencyType, SelectOption } from '../../../../shared';
import { TransactionDirection } from '../../../wallet/models/transactions.model';

export type PlanStatus = 'active' | 'paused' | 'closed';
export type RiskBand = 'low' | 'medium' | 'medium-high' | 'high';

export interface PlanSummaryItem {
  label: string;
  value: string;
  tone?: 'default' | 'positive';
}

export interface PlanTransaction {
  id: string;
  title: string;
  timestamp: string;
  amount: number;
  direction: TransactionDirection;
}

export const RISK_BAND_LABEL: Record<RiskBand, string> = {
  low: 'Low Risk',
  medium: 'Medium Risk',
  'medium-high': 'Medium-High Risk',
  high: 'High Risk',
};

export const PLAN_STATUS_LABEL: Record<PlanStatus, string> = {
  active: 'Active Plan',
  paused: 'Paused Plan',
  closed: 'Closed Plan',
};

export type MoreOptionActionType = 'neutral' | 'destructive';

export interface MoreOption {
  icon: string;
  title: string;
  description: string;
  actionType: MoreOptionActionType;
  action: () => void;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type InvestmentStatus = 'active' | 'matured' | 'premature_closed' | 'closed';
export type IPortfolioTab = 'portfolio' | 'explore';

export interface AssetAllocationSlice {
  label: string;
  percentage: number;
  color: string;
}

export interface SuggestionCard {
  id: string;
  title: string;
  risk: RiskLevel | null;
  img: string;
  icon?: string;
}

export interface InvestmentRow {
  id: string;
  name: string;
  category: string;
  amount: number;
  rateLabel: string;
  img: string;
  route?: string;
  /** Raw account status of the investment, e.g. 'Active' | 'Matured' */
  status?: string;
}

export const RISK_META: Record<RiskLevel, { label: string; icon: string }> = {
  LOW: { label: 'Low risk', icon: 'check_circle' },
  MEDIUM: { label: 'Medium risk', icon: 'info' },
  HIGH: { label: 'High risk', icon: 'close' },
};

export interface ExploreProduct extends SuggestionCard {
  badge?: string;
}

export interface CategoryCard extends SuggestionCard {
  categoryClass: string;
}

export type ExploreTab = string | InvestmentStatus | null;

export interface InvestProductSummaryItem {
  label: string;
  value: string;
  tone?: 'default' | 'positive';
  badge?: RiskLevel;
}

export interface ProductFaq {
  id: string;
  question: string;
  answer: string;
}

export interface InvestProduct {
  id: string;
  name: string;
  category: string;
  categoryId?: string;
  img: string;
  risk: RiskLevel | null;
  rateLabel: string;
  unitPrice?: string;
  description?: string;
  matchLabel?: string;
  summaryItems?: InvestProductSummaryItem[];
  faqs?: ProductFaq[];
}

export interface WalletOption {
  code: CurrencyType;
  label: string;
  flag: string;
  balance: string;
  balanceAmount: number;
}

export const DEFAULT_CATEGORY_IMAGE = 'assets/images/products/general.png';
export const DEFAULT_CATEGORY_IMAGE_SMALL = 'assets/images/products/general-sm.png';
export const DEFAULT_CATEGORY_COLOR = '#9e9e9e';

export enum ProductCategoryUnit {
  UNIT_BASED = 'UNIT_BASED',
  FIXED_TENOR = 'FIXED_TENOR',
}

export const WALLET_FLAG_MAP: Record<string, string> = {
  NGN: 'assets/images/country-flags/nigeria-flag.png',
  USD: 'assets/images/country-flags/usa-flag.png',
};

export const PRODUCT_PURCHASE_STORAGE_KEYS = {
  planName: StorageKeys.PRODUCT_PLAN_NAME,
  minInvestAmt: StorageKeys.MIN_INVEST_AMT,
  maxInvestAmt: StorageKeys.MAX_INVEST_AMT,
} as const;

export enum InvestmentObjective {
  CAPITAL_PRESERVATION = 'CAPITAL_PRESERVATION',
  INCOME = 'INCOME',
  GROWTH = 'GROWTH',
  SPECULATION = 'SPECULATION',
  RETIREMENT = 'RETIREMENT',
  OTHER = 'OTHER',
}

export const INVESTMENT_OBJECTIVE_OPTIONS: SelectOption<InvestmentObjective>[] = [
  { value: InvestmentObjective.CAPITAL_PRESERVATION, label: 'Capital Preservation' },
  { value: InvestmentObjective.INCOME, label: 'Income' },
  { value: InvestmentObjective.GROWTH, label: 'Growth' },
  { value: InvestmentObjective.SPECULATION, label: 'Speculation' },
  { value: InvestmentObjective.RETIREMENT, label: 'Retirement' },
  { value: InvestmentObjective.OTHER, label: 'Other' },
];

export enum InvestmentKnowledge {
  POOR = 'POOR',
  FAIR = 'FAIR',
  GOOD = 'GOOD',
  EXCELLENT = 'EXCELLENT',
}

export const INVESTMENT_KNOWLEDGE_OPTIONS: SelectOption<InvestmentKnowledge>[] = [
  { value: InvestmentKnowledge.POOR, label: 'Poor' },
  { value: InvestmentKnowledge.FAIR, label: 'Fair' },
  { value: InvestmentKnowledge.GOOD, label: 'Good' },
  { value: InvestmentKnowledge.EXCELLENT, label: 'Excellent' },
];

export enum InvestingExperience {
  NONE = 'NONE',
  BELOW_ONE_YEAR = 'BELOW_ONE_YEAR',
  ONE_TO_TWO_YEARS = 'ONE_TO_TWO_YEARS',
  TWO_TO_FIVE_YEARS = 'TWO_TO_FIVE_YEARS',
  ABOVE_FIVE_YEARS = 'ABOVE_FIVE_YEARS',
}

export const INVESTING_EXPERIENCE_OPTIONS: SelectOption<InvestingExperience>[] = [
  { value: InvestingExperience.NONE, label: 'None' },
  { value: InvestingExperience.BELOW_ONE_YEAR, label: 'Below 1 year' },
  { value: InvestingExperience.ONE_TO_TWO_YEARS, label: '1-2 years' },
  { value: InvestingExperience.TWO_TO_FIVE_YEARS, label: '2-5 years' },
  { value: InvestingExperience.ABOVE_FIVE_YEARS, label: 'Above 5 years' },
];

export enum InvestmentTimeFrame {
  BELOW_ONE_YEAR = 'BELOW_ONE_YEAR',
  ONE_TO_TWO_YEARS = 'ONE_TO_TWO_YEARS',
  TWO_TO_FIVE_YEARS = 'TWO_TO_FIVE_YEARS',
  ABOVE_FIVE_YEARS = 'ABOVE_FIVE_YEARS',
}

export const INVESTMENT_TIMEFRAME_OPTIONS: SelectOption<InvestmentTimeFrame>[] = [
  { value: InvestmentTimeFrame.BELOW_ONE_YEAR, label: 'Below 1 year' },
  { value: InvestmentTimeFrame.ONE_TO_TWO_YEARS, label: '1-2 years' },
  { value: InvestmentTimeFrame.TWO_TO_FIVE_YEARS, label: '2-5 years' },
  { value: InvestmentTimeFrame.ABOVE_FIVE_YEARS, label: 'Above 5 years' },
];

export enum AccountClosureReason {
  MATURITY = 'MATURITY',
  EARLY_TERMINATION = 'EARLY_TERMINATION',
}

export enum AccountStatus {
  SUBMITTED_AND_PENDING_APPROVAL = 'SUBMITTED_AND_PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  ACTIVE = 'ACTIVE',
  WITHDRAWN = 'WITHDRAWN',
  REJECTED = 'REJECTED',
  CLOSED = 'CLOSED',
  PREMATURE_CLOSED = 'PREMATURE_CLOSED',
  MATURED = 'MATURED',
  UNKNOWN = 'UNKNOWN',
}

export enum ProductRiskLevel {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export interface PortfolioCurrencyTotal {
  currency: CurrencyType;
  investmentCount: number;
  totalDepositAmount: number;
}

export interface PortfolioCategoryTotal {
  categoryName: string;
  totalDepositAmount: number;
  color?: string;
}
