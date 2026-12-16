import { CurrencyType } from '../../../shared';
import { TransactionDirection, TransactionStatus } from './transactions.model';

export interface TransactionResponse {
  id: string;
  transactionReference: string;
  transactionType: string;
  transactionDirection: TransactionDirection;
  transactionStatus: TransactionStatus;
  amount: number;
  currency: CurrencyType;
  narration: string;
  transactionDate: Date;
  sourceAccountName: string;
  sourceAccountNumber: string;
  destinationAccountName: string;
  destinationAccountNumber: string;
  destinationBankCode: string;
  failureReason: string;
  createdAt: Date;
  customerInvestmentId?: string;
}
