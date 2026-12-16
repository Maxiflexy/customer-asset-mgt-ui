export type TransactionTab = 'all' | 'wallet-transactions' | 'investment-transactions';

export interface TransactionList {
  id: string;
  title: string;
  timestamp: string;
  createdAt: Date | null;
  amount: number;
  direction: TransactionDirection;
  status: TransactionStatus;
}

// export type TransactionDirection = 'credit' | 'debit';

export interface TransactionGroup<T = TransactionList> {
  label: string;
  transactions: T[];
}

export interface TransactionGrouperOptions {
  /** First day of week: 0 = Sunday … 6 = Saturday. Default 1 (Monday). */
  weekStartDay?: number;
  /** Locale for month/year labels. Default 'en-GB'. */
  locale?: string;
}

export enum TransactionStatus {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
}

export enum TransactionDirection {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
}
