import {
  GetInvestmentResponse,
  GetPortfolioSummaryResponse,
  GetProductCategoriesResponse,
  GetProductResponse,
  PurchaseQuoteResponse,
  ValidateLiquidationQuoteResponse,
} from '../models/portfolio.api.model';

export interface PortfolioState {
  products: GetProductResponse[] | null;
  product: GetProductResponse | null;
  authenticationValidatedKey: string | null;
  investments: GetInvestmentResponse[] | null;
  investmentDetails: GetInvestmentResponse | null;
  liquidationQuote: ValidateLiquidationQuoteResponse | null;
  purchaseQuote: PurchaseQuoteResponse | null;
  productCategories: GetProductCategoriesResponse[] | null;
  loading: boolean;
  loadingLiquidationQuote: boolean;
  loadingPurchaseQuote: boolean;
  loadingLiquidation: boolean;
  error: string | null;
  summary: GetPortfolioSummaryResponse | null;
  downloadingStatement: boolean;
}

export const initialState: PortfolioState = {
  products: null,
  product: null,
  investments: null,
  investmentDetails: null,
  liquidationQuote: null,
  purchaseQuote: null,
  productCategories: null,
  loading: false,
  loadingLiquidationQuote: false,
  loadingPurchaseQuote: false,
  loadingLiquidation: false,
  authenticationValidatedKey: null,
  error: null,
  summary: null,
  downloadingStatement: false,
};
