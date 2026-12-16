import moment from 'moment';
import { ROUTE_PATHS } from '../../../../core';
import {
  GetInvestmentResponse,
  GetProductCategoriesResponse,
  GetProductResponse,
} from './portfolio.api.model';
import {
  CategoryCard,
  DEFAULT_CATEGORY_IMAGE,
  DEFAULT_CATEGORY_IMAGE_SMALL,
  ExploreProduct,
  InvestmentRow,
  InvestProduct,
  InvestProductSummaryItem,
  PlanSummaryItem,
  ProductCategoryUnit,
  ProductRiskLevel,
  RISK_META,
  RiskLevel,
} from './portfolio.model';
import { CURRENCY_SYMBOLS, CurrencyType, MoneyUtil, StringUtil } from '../../../../shared';

type SummaryDescriptor = {
  key: string;
  when: (p: GetProductResponse) => boolean;
  item: (p: GetProductResponse) => InvestProductSummaryItem;
};

function mapRiskLevel(level?: ProductRiskLevel): RiskLevel | null {
  return level ? (ProductRiskLevel[level] ?? null) : null;
}

function formatCurrency(amount: number, currency: CurrencyType, decimalPlaces = 2): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? '';
  const decimals = Math.max(0, decimalPlaces);
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${symbol}${formatted}`;
}

function formatUnitPrice(product: GetProductResponse): string | undefined {
  if (product.unitPrice == null) return undefined;
  return `${formatCurrency(product.unitPrice, product.currency, product.decimalPlaces)} per unit`;
}

function parsePositiveNumber(value?: string | number | null): number | null {
  if (value == null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function formatApiCode(value?: string | null): string {
  return StringUtil.removeUnderScore(value ?? '').trim().toLowerCase();
}

function formatUnitLabel(unit: string | undefined, value: number, fallback = 'days'): string {
  const base = formatApiCode(unit) || fallback;
  if (value === 1) {
    return base.endsWith('s') ? base.slice(0, -1) : base;
  }
  return base.endsWith('s') ? base : `${base}s`;
}

function formatAmountRange(p: GetProductResponse): string {
  const min = parsePositiveNumber(p.minimumDepositAmount);
  const max = parsePositiveNumber(p.maximumDepositAmount);

  if (min != null && max != null) {
    const minText = formatCurrency(min, p.currency, p.decimalPlaces);
    if (min === max) return minText;
    return `${minText} – ${formatCurrency(max, p.currency, p.decimalPlaces)}`;
  }
  if (min != null) return `From ${formatCurrency(min, p.currency, p.decimalPlaces)}`;
  return `Up to ${formatCurrency(max!, p.currency, p.decimalPlaces)}`;
}

function formatTermRange(p: GetProductResponse): string {
  const min = parsePositiveNumber(p.minimumDepositTerm);
  const max = parsePositiveNumber(p.maximumDepositTerm);
  const minText = min != null ? `${min} ${formatUnitLabel(p.minimumDepositTermUnit, min)}` : null;
  const maxText = max != null ? `${max} ${formatUnitLabel(p.maximumDepositTermUnit, max)}` : null;

  if (minText && maxText) {
    const sameUnit =
      formatApiCode(p.minimumDepositTermUnit) === formatApiCode(p.maximumDepositTermUnit);
    return min === max && sameUnit ? minText : `${minText} – ${maxText}`;
  }
  if (minText) return `From ${minText}`;
  return `Up to ${maxText}`;
}

function formatUnitsRange(p: GetProductResponse): string {
  const min = parsePositiveNumber(p.minimumPurchaseUnit);
  const max = parsePositiveNumber(p.maximumPurchaseUnit);

  if (min != null && max != null) {
    if (min === max) return `${min.toLocaleString('en-US')} ${min === 1 ? 'unit' : 'units'}`;
    return `${min.toLocaleString('en-US')} – ${max.toLocaleString('en-US')} units`;
  }
  if (min != null) return `From ${min.toLocaleString('en-US')} ${min === 1 ? 'unit' : 'units'}`;
  return `Up to ${max!.toLocaleString('en-US')} ${max === 1 ? 'unit' : 'units'}`;
}

type PlanSummaryDescriptor = {
  key: string;
  when: (res: GetInvestmentResponse) => boolean;
  item: (res: GetInvestmentResponse) => PlanSummaryItem;
};

function formatPlanDate(value: Date | string | number): string {
  return moment(value).format('dddd, MMMM Do YYYY');
}

const PLAN_CREATED_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'created-on',
  when: (res) => Boolean(res.createdAt),
  item: (res) => ({
    label: 'Plan created on',
    value: formatPlanDate(res.createdAt),
  }),
};

const PLAN_MATURES_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'matures-on',
  when: (res) => res.maturityDate != null && moment(res.maturityDate).isValid(),
  item: (res) => ({
    label: 'Plan matures on',
    value: formatPlanDate(res.maturityDate!),
  }),
};

const PLAN_ANNUAL_RETURN_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'expected-annual-return',
  when: (res) => res.annualInterestRate != null && res.annualInterestRate > 0,
  item: (res) => ({
    label: 'Expected annual return',
    value: `${res.annualInterestRate}% annualized`,
    tone: 'positive',
  }),
};

const PLAN_DEPOSITS_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'total-deposits',
  when: (res) => res.depositAmount != null,
  item: (res) => ({
    label: 'Total deposits',
    value: formatCurrency(res.depositAmount, res.currency, res.productDetails?.decimalPlaces),
  }),
};

const PLAN_STATUS_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'liquidation-status',
  when: (res) => Boolean(res.accountStatus),
  item: (res) => ({
    label: 'Liquidation Status',
    value: res.accountStatus,
  }),
};

const PLAN_UNITS_HELD_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'units-held',
  when: (res) => res.unitsHeld != null,
  item: (res) => ({
    label: 'Units held',
    value: `${res.unitsHeld!.toLocaleString('en-US')} ${
      res.unitsHeld === 1 ? 'unit' : 'units'
    }`,
  }),
};

const PLAN_UNIT_PRICE_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'current-unit-price',
  when: (res) => res.productDetails?.unitPrice != null,
  item: (res) => ({
    label: 'Current unit price',
    value: formatCurrency(
      res.productDetails!.unitPrice!,
      res.productDetails!.currency,
      res.productDetails!.decimalPlaces,
    ),
  }),
};

const PLAN_CURRENT_VALUE_DESCRIPTOR: PlanSummaryDescriptor = {
  key: 'current-value',
  when: (res) => res.accountBalance != null,
  item: (res) => ({
    label: 'Current value',
    value: formatCurrency(res.accountBalance, res.currency, res.productDetails?.decimalPlaces),
  }),
};

const FIXED_TENOR_PLAN_SUMMARY_DESCRIPTORS: PlanSummaryDescriptor[] = [
  PLAN_CREATED_DESCRIPTOR,
  PLAN_MATURES_DESCRIPTOR,
  PLAN_ANNUAL_RETURN_DESCRIPTOR,
  PLAN_DEPOSITS_DESCRIPTOR,
  PLAN_STATUS_DESCRIPTOR,
];

const UNIT_BASED_PLAN_SUMMARY_DESCRIPTORS: PlanSummaryDescriptor[] = [
  PLAN_CREATED_DESCRIPTOR,
  PLAN_UNITS_HELD_DESCRIPTOR,
  PLAN_UNIT_PRICE_DESCRIPTOR,
  PLAN_CURRENT_VALUE_DESCRIPTOR,
  PLAN_DEPOSITS_DESCRIPTOR,
  PLAN_STATUS_DESCRIPTOR,
];

const GENERIC_PLAN_SUMMARY_DESCRIPTORS: PlanSummaryDescriptor[] = [
  PLAN_CREATED_DESCRIPTOR,
  PLAN_MATURES_DESCRIPTOR,
  PLAN_ANNUAL_RETURN_DESCRIPTOR,
  PLAN_UNITS_HELD_DESCRIPTOR,
  PLAN_UNIT_PRICE_DESCRIPTOR,
  PLAN_CURRENT_VALUE_DESCRIPTOR,
  PLAN_DEPOSITS_DESCRIPTOR,
  PLAN_STATUS_DESCRIPTOR,
];

const PRODUCT_SUMMARY_DESCRIPTORS: SummaryDescriptor[] = [
  {
    key: 'expected-return',
    when: (p) => p.annualInterestRate != null && p.annualInterestRate > 0,
    item: (p) => ({
      label: 'Expected return',
      value: `+${p.annualInterestRate}% annualized`,
      tone: 'positive',
    }),
  },
  {
    key: 'rate-effective-date',
    when: (p) => Boolean(p.interestRateChart?.startDate),
    item: (p) => ({
      label: 'Rate effective date',
      value: `Rate effective from ${moment(p.interestRateChart!.startDate).format('D MMM YYYY')}`,
    }),
  },
  {
    key: 'investment-amount',
    when: (p) =>
      parsePositiveNumber(p.minimumDepositAmount) != null ||
      parsePositiveNumber(p.maximumDepositAmount) != null,
    item: (p) => ({
      label: 'Investment amount',
      value: formatAmountRange(p),
    }),
  },
  {
    key: 'term',
    when: (p) =>
      parsePositiveNumber(p.minimumDepositTerm) != null ||
      parsePositiveNumber(p.maximumDepositTerm) != null,
    item: (p) => ({
      label: 'Term',
      value: formatTermRange(p),
    }),
  },
  {
    key: 'lock-in',
    when: (p) => p.minimumHoldingPeriod != null && p.minimumHoldingPeriod > 0,
    item: (p) => ({
      label: 'Lock-in',
      value: `No withdrawal before ${p.minimumHoldingPeriod} ${formatUnitLabel(p.minimumHoldingPeriodUnit, p.minimumHoldingPeriod!)}`,
    }),
  },
  {
    key: 'payout',
    when: (p) => p.redemptionSettlementCycle != null && p.redemptionSettlementCycle > 0,
    item: (p) => ({
      label: 'Payout',
      value: `Payout settles ${p.redemptionSettlementCycle} ${formatUnitLabel('days', p.redemptionSettlementCycle!)} after redemption`,
    }),
  },
  {
    key: 'unit-price',
    when: (p) => p.unitPrice != null,
    item: (p) => ({
      label: 'Unit price',
      value: formatUnitPrice(p)!,
    }),
  },
  {
    key: 'units-per-order',
    when: (p) =>
      parsePositiveNumber(p.minimumPurchaseUnit) != null ||
      parsePositiveNumber(p.maximumPurchaseUnit) != null,
    item: (p) => ({
      label: 'Units per order',
      value: formatUnitsRange(p),
    }),
  },
  {
    key: 'minimum-order-value',
    when: (p) => p.unitPrice != null && parsePositiveNumber(p.minimumPurchaseUnit) != null,
    item: (p) => ({
      label: 'Estimated minimum order',
      value: `From ${formatCurrency(p.unitPrice! * p.minimumPurchaseUnit!, p.currency, p.decimalPlaces)}`,
    }),
  },
  {
    key: 'pricing-schedule',
    when: (p) => Boolean(formatApiCode(p.navPricingSchedule)),
    item: (p) => ({
      label: 'Pricing schedule',
      value: `Price updated ${formatApiCode(p.navPricingSchedule)}`,
    }),
  },
  {
    key: 'management-fee',
    when: (p) => p.managementFeeAmount != null && p.managementFeeAmount > 0,
    item: (p) => {
      const freq = formatApiCode(p.managementFeeBillingFrequency ?? p.feeBillingFrequency);
      const amount = formatCurrency(p.managementFeeAmount!, p.currency, p.decimalPlaces);
      return {
        label: 'Management fee',
        value: freq ? `${amount} ${freq} management fee` : `${amount} management fee`,
      };
    },
  },
  {
    key: 'risk',
    when: (p) => mapRiskLevel(p.investmentRiskLevel) != null,
    item: (p) => {
      const risk = mapRiskLevel(p.investmentRiskLevel)!;
      return {
        label: 'Risk',
        value: RISK_META[risk].label,
        badge: risk,
      };
    },
  },
];

function _mapProductsToExploreProducts(product: GetProductResponse): ExploreProduct {
  return {
    id: product.productId,
    title: product.productName,
    risk: mapRiskLevel(product.investmentRiskLevel),
    img: product.iconUrl || DEFAULT_CATEGORY_IMAGE,
    badge: product.annualInterestRate ? `${product.annualInterestRate}% p.a` : undefined,
  };
}

function _mapProductsToInvestProducts(product: GetProductResponse): InvestProduct {
  return {
    id: product.productId,
    name: product.productName,
    category: product.categoryName,
    categoryId: product.productCategoryId,
    img: product.iconUrl || DEFAULT_CATEGORY_IMAGE_SMALL,
    risk: mapRiskLevel(product.investmentRiskLevel),
    rateLabel: product.annualInterestRate ? `${product.annualInterestRate}% p.a` : '',
    unitPrice: formatUnitPrice(product),
  };
}

function _mapInvestmentsToInvestmentRow(res: GetInvestmentResponse): InvestmentRow {
  return {
    id: res.id,
    name: res.investmentLabel,
    category: res.productName,
    amount: res.depositAmount,
    rateLabel:
      res.annualInterestRate != null ? `${res.annualInterestRate}% p.a.` : '',
    img: res.iconUrl || DEFAULT_CATEGORY_IMAGE_SMALL,
    route: `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.ROOT}/${ROUTE_PATHS.PORTFOLIO.MY_INVESTMENTS}${res.productId}`,
    status: res.accountStatus,
  };
}

function _mapProductCategories(category: GetProductCategoriesResponse) {
  return {
    id: category.productCategoryId,
    categoryClass: category.categoryClass,
    title: category.displayName || category.categoryName,
    risk: mapRiskLevel(category.investmentRiskLevel),
    img: category.iconUrl || DEFAULT_CATEGORY_IMAGE,
  };
}

function _mapInvestmentPlanSummary(res: GetInvestmentResponse): PlanSummaryItem[] {
  const categoryClass = res.productDetails?.categoryClass ?? res.productCategoryClass;

  let descriptors = GENERIC_PLAN_SUMMARY_DESCRIPTORS;
  if (categoryClass === ProductCategoryUnit.FIXED_TENOR) {
    descriptors = FIXED_TENOR_PLAN_SUMMARY_DESCRIPTORS;
  } else if (categoryClass === ProductCategoryUnit.UNIT_BASED) {
    descriptors = UNIT_BASED_PLAN_SUMMARY_DESCRIPTORS;
  }

  return descriptors.filter((descriptor) => descriptor.when(res)).map((descriptor) => descriptor.item(res));
}

function _mapProduct(product: GetProductResponse): InvestProduct {
  const risk = mapRiskLevel(product.investmentRiskLevel);
  const summaryItems = PRODUCT_SUMMARY_DESCRIPTORS.filter((d) => d.when(product)).map((d) =>
    d.item(product),
  );

  return {
    id: product.productId,
    name: product.productName,
    img: product.iconUrl || DEFAULT_CATEGORY_IMAGE,
    category: product.categoryName,
    description: product.description,
    risk,
    rateLabel: product.annualInterestRate ? `${product.annualInterestRate}% p.a` : '',
    unitPrice: formatUnitPrice(product),
    summaryItems,
    faqs: product.faqs,
  };
}

export function mapProductCategories(
  categories: GetProductCategoriesResponse[] = [],
): CategoryCard[] {
  return categories.map(_mapProductCategories);
}

export function mapInvestmentsToInvestmentRow(
  investments: GetInvestmentResponse[] = [],
): InvestmentRow[] {
  return investments.map(_mapInvestmentsToInvestmentRow);
}

export function mapProductsToExploreProducts(
  products: GetProductResponse[] = [],
): ExploreProduct[] {
  return products.map(_mapProductsToExploreProducts);
}

export function mapProductsToInvestProducts(products: GetProductResponse[] = []): InvestProduct[] {
  return products.map(_mapProductsToInvestProducts);
}

export function mapInvestmentPlanSummary(investment: GetInvestmentResponse): PlanSummaryItem[] {
  return _mapInvestmentPlanSummary(investment);
}

export function mapProduct(product: GetProductResponse): InvestProduct {
  return _mapProduct(product);
}
