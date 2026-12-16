import { Campaign } from '../../models';

export interface CampaignState {
  campaigns: Campaign[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const initialState: CampaignState = {
  campaigns: [],
  loading: false,
  loaded: false,
  error: null,
};
