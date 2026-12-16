import { GetSupportSettings } from '../models/support.api.model';

export interface SupportState {
  supportSettings: GetSupportSettings | null;
  /** True once the settings request has completed (success or failure) — used to fetch only on first module visit. */
  settingsLoaded: boolean;
  error: string | null;
  loading: boolean;
}

export const initialState: SupportState = {
  supportSettings: null,
  settingsLoaded: false,
  error: null,
  loading: false,
};
