import { SelectOption } from '../../../../shared';

export type KycStatus = 'pending' | 'verified' | 'rejected';

export const KYC_STATUS_LABEL: Record<KycStatus, string> = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

export interface ToggleSettingConfig {
  id: string;
  icon: string;
  label: string;
  enabled: boolean;
  selectable?: boolean;
  loading?: boolean;
  route?: string;
}

export interface ProfileUser {
  name: string;
  email: string;
  avatarUrl: string;
}

export interface DetailItem {
  label: string;
  value: string;
}

export interface ProfileDetailsData {
  avatarUrl: string;
  name: string;
  email: string;
  bio: DetailItem[];
  contact: DetailItem[];
}

export const AUTHENTICATOR_APPS: SelectOption<string>[] = [
  { value: 'google', label: 'Google Authenticator' },
  { value: 'microsoft', label: 'Microsoft Authenticator' },
  { value: 'duo', label: 'Duo Mobile' },
  { value: 'authy', label: 'Authy' },
];

export type AvatarSelection =
  { type: 'coin'; path: string } | { type: 'photo'; url: string } | { type: 'none' };

export interface PresetCoin {
  id: string;
  path: string;
}
