import { ApiResponse } from '../../../../core/models';

interface OnboardingState {
  loading: boolean;
  error: string | null;
  response: ApiResponse<any> | null;
  reference: string | null;
  maskedEmail: string | null;
  password: string | null;
  pin: string | null;
}

export const initialState: OnboardingState = {
  loading: false,
  error: null,
  response: null,
  reference: null,
  password: null,
  maskedEmail: null,
  pin: null,
};
