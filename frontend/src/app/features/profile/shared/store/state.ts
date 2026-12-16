import { ApiResponse } from '../../../../core/models';
import {
  CustomerReferralsResponse,
  GeneratedSecretResponse,
  GetProfilePicture,
  GetProfileResponse,
  IBankInformationResponse,
} from '../models/profile.api.model';

interface ProfileState {
  loading: boolean;
  error: string | null;
  response: ApiResponse<any> | null;
  password: string | null;
  oldPin: string | null;
  user: GetProfileResponse | null;
  bankInfo: IBankInformationResponse | null;
  fetchingBankInformation: boolean;
  twoFaSetup: GeneratedSecretResponse | null;
  fetchingTwoFaSetup: boolean;
  referrals: CustomerReferralsResponse | null;
  fetchingReferrals: boolean;
  profilePicture: GetProfilePicture | null;
  loadingProfilePicture: boolean;
  uploadingProfilePicture: boolean;
  deletingProfilePicture: boolean;
}

export const initialState: ProfileState = {
  loading: false,
  error: null,
  response: null,
  password: null,
  oldPin: null,
  user: null,
  bankInfo: null,
  fetchingBankInformation: false,
  twoFaSetup: null,
  fetchingTwoFaSetup: false,
  referrals: null,
  fetchingReferrals: false,
  profilePicture: null,
  loadingProfilePicture: false,
  uploadingProfilePicture: false,
  deletingProfilePicture: false,
};
