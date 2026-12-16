import { TransactionResponse } from '../models/transactions.api.model';

interface TransactionState {
  loading: boolean;
  transaction: TransactionResponse | null;
  error: any;
}

export const initialState: TransactionState = {
  loading: false,
  transaction: null,
  error: null,
};
