import { GetFaqResponse } from '../models/faq.api.model';

export interface FaqState {
  faqs: GetFaqResponse[] | null;
  loading: boolean;
  error: string | null;
}

export const initialState: FaqState = {
  faqs: null,
  loading: false,
  error: null,
};
