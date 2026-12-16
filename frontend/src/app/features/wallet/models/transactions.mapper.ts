import { TransactionResponse } from './transactions.api.model';
import { TransactionList, TransactionDirection } from './transactions.model';

export function _mapTransactionsToTransactionList(
  transaction: TransactionResponse,
): TransactionList {
  const direction = TransactionDirection[
    transaction.transactionDirection as TransactionDirection
  ] as TransactionDirection;

  return {
    id: transaction.id || transaction.transactionReference,
    title: transaction.narration || transaction.transactionType || 'Transaction',
    timestamp: formatTransactionDate(transaction.transactionDate || transaction.createdAt),
    createdAt: parseTransactionDate(transaction.createdAt || transaction.transactionDate),
    amount: transaction.amount || 0,
    direction,
    status: transaction.transactionStatus,
  };
}

export function mapTransactionsToTransactionList(
  transactions: TransactionResponse[] = [],
): TransactionList[] {
  return transactions.map(_mapTransactionsToTransactionList);
}

function formatTransactionDate(dateVal?: string | Date): string {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return String(dateVal);

  const time = date
    .toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
    .toLowerCase();

  const formattedDate = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return `${time} • ${formattedDate}`;
}

function parseTransactionDate(dateVal?: string | Date): Date | null {
  if (!dateVal) return null;
  const date = new Date(dateVal);
  return isNaN(date.getTime()) ? null : date;
}
