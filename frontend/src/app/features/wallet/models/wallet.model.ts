export type FundWalletModalView = 'options' | 'enter-amount';
export type WithdrawWalletModalView = 'enter-amount' | 'confirm-pin';
export interface FundWalletOption {
  label: string;
  icon: string;
  disable?: boolean;
  view?: FundWalletModalView;
  action: () => void;
}
