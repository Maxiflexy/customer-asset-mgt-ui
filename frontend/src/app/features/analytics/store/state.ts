import { GetAnalyticsResponse } from '../models/analytics.model';

export interface AnalyticsState {
  analytics: GetAnalyticsResponse | null;
  loading: boolean;
  error: string | null;
}

export const initialState: AnalyticsState = {
  analytics: null,
  loading: false,
  error: null,
};
