export const PORTFOLIO_ROUTES = {
  ROOT: 'portfolio',
  OVERVIEW: 'overview',
  INVESTMENT_EXPERIENCE: 'investment-experience',
  MY_INVESTMENTS: 'my-investments',
  INVESTMENT_CALCULATOR: 'investment-calculator',
  INVESTMENT_DETAILS: (id: string) => `my-investments/${id}`,
  PLAN_TRANSACTIONS: (id: string) => `my-investments/${id}/plan-transactions`,
  INVEST: {
    ROOT: 'invest',
    HOME: 'home',
    PRODUCT_DETAILS: (id: string) => `product-details/${id}`,
    ENTER_PLAN_NAME: (id: string) => `enter-plan-name/${id}`,
    FUND_PLAN: (id: string) => `fund-plan/${id}`,
    TOP_UP: (investmentId: string) => `top-up/${investmentId}`,
  },
};
