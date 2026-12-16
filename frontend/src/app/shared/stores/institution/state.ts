import { GetBanksResponse, NameEnquiryResponse } from '../../models';

export interface InstitutionState {
  loading: boolean;
  banks: GetBanksResponse[];
  response: NameEnquiryResponse | null;
  error: string | null;
}

export const initialState: InstitutionState = {
  loading: false,
  error: null,
  response: null,
  banks: [],
};
