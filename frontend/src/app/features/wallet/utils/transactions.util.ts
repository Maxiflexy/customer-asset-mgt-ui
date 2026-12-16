import { TransactionGroup, TransactionGrouperOptions } from '../models/transactions.model';

/**
 * Groups transactions by time periods (Today, Yesterday, This Week, This Month, Month + Year).
 * Sorts transactions in descending order of creation date.
 *
 * @param transactions - Array of transactions with a createdAt property (Date or null).
 * @param options - Optional configuration for grouping.
 * @param options.weekStartDay - Day of week to start counting weeks (0-6, default: 1 for Monday).
 * @param options.locale - Locale for month/year formatting (default: 'en-GB').
 * @param now - Reference date for determining 'Today', 'Yesterday', 'This Week', 'This Month' (default: current date).
 * @returns Array of TransactionGroup objects, each containing a label and the transactions for that period.
 *
 * @template T - Transaction type extending { createdAt: Date | null }.
 * @example
 * // Group transactions by time periods
 * const grouped = groupTransactions(myTransactions);
 *
 * // Group with custom week start (Sunday)
 * const groupedSunday = groupTransactions(myTransactions, { weekStartDay: 0 });
 */
export function groupTransactions<T extends { createdAt: Date | null }>(
  transactions: T[],
  options: TransactionGrouperOptions = {},
  now: Date = new Date(),
): TransactionGroup<T>[] {
  const weekStartDay = options.weekStartDay ?? 1;
  const monthYearFormatter = new Intl.DateTimeFormat(options.locale ?? 'en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const dayKey = (date: Date): number =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

  const weekKey = (date: Date): number => {
    const offset = (date.getDay() - weekStartDay + 7) % 7;
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
    return Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  };

  const todayKey = dayKey(now);
  const yesterdayKey = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const thisWeekKey = weekKey(now);
  const thisMonthKey = now.getFullYear() * 100 + (now.getMonth() + 1);

  const bucketLabel = (date: Date): string => {
    if (dayKey(date) === todayKey) return 'Today';
    if (dayKey(date) === yesterdayKey) return 'Yesterday';
    if (weekKey(date) === thisWeekKey) return 'This Week';
    if (date.getFullYear() * 100 + (date.getMonth() + 1) === thisMonthKey) return 'This Month';
    return monthYearFormatter.format(date);
  };

  const valid = transactions.filter((tx) => tx.createdAt && !isNaN(tx.createdAt.getTime()));
  const sorted = valid.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());

  const groups: TransactionGroup<T>[] = [];
  let current: TransactionGroup<T> | undefined;

  for (const tx of sorted) {
    const label = bucketLabel(tx.createdAt!);
    if (!current || current.label !== label) {
      current = { label, transactions: [] };
      groups.push(current);
    }
    current.transactions.push(tx);
  }
  return groups;
}
