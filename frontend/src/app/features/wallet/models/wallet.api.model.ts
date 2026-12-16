import { CurrencyType } from '../../../shared';

export interface GetWalletResponse {
  accountNumber: string;
  accountName: string;
  bankName: string;
  cbaAccountNumber: string;
  currency: string;
  status: string;
  accountBalance: number;
  availableBalance: number;
  customerWalletId: string;
}

export interface InitiateFundWalletDto {
  amount: number;
  transactionChannel: 'BANK_TRANSFER';
  customerWalletId: string;
}

export interface InitiateFundWalletResponse {
  transactionReference: string;
  virtualAccountNumber: string;
  accountName: string;
  bankName: string;
  currency: CurrencyType;
  amount: number;
  feeAmount: number;
  expiresAt: Date;
}

export interface WithdrawFundDto {
  customerWalletId: string;
  amount: number;
  narration: string;
  transactionChannel: 'BANK_TRANSFER';
  authenticationType: 'PIN';
  authenticationKey: string;
}

export interface DownloadStatementDto {
  startDate: string | Date;
  endDate: string | Date;
  id?: string;
}
