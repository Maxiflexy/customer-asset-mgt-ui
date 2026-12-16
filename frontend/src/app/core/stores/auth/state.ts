import { GeneratedSecretResponse } from '../../models/auth.model';

export interface IAuthState {
  loading: boolean;
  error: any;
  response: any;
  email: string | null;
  verificationCode: string | null;
  twoFaReference: string | null;
  isTwoFaEnabled: boolean;
  notificationsEnabled: boolean;
  recoveryEmail: string | null;
  recoverySecret: GeneratedSecretResponse | null;
  /** The emailed reset code; the backend re-checks it when the reset is completed. */
  recoveryCode: string | null;
}

export const initialState: IAuthState = {
  loading: false,
  error: null,
  response: null,
  email: null,
  verificationCode: null,
  twoFaReference: null,
  isTwoFaEnabled: false,
  notificationsEnabled: false,
  recoveryEmail: null,
  recoverySecret: null,
  recoveryCode: null,
};
