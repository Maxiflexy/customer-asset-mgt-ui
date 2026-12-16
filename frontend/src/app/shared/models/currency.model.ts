export interface CurrencyOption {
  code: CurrencyType;
  flag: string;
}

export type CurrencyType = 'NGN' | 'USD';

export const CURRENCY_SYMBOLS: Record<CurrencyType, string> = {
  NGN: '₦',
  USD: '$',
};
