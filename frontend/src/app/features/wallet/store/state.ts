import { GetWalletResponse } from '../models/wallet.api.model';

export interface WalletState {
  wallet: GetWalletResponse | null;
  loading: boolean;
  downloadingStatement: boolean;
  error: string | null;
}

export const initialState: WalletState = {
  wallet: null,
  loading: false,
  downloadingStatement: false,
  error: null,
};
