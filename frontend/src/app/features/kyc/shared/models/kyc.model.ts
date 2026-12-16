import {
  KYC_PHASE_ONE_ROUTES,
  KYC_ROUTES,
} from '../../../../core/constants/routes/kyc.routes.constant';
import { Field, SelectOption } from '../../../../shared';

export interface KycStepMeta {
  id: number;
  timelineTitle: string;
  timelineDescription: string;
  path: string;
}

/** The 8 verification steps, in order. Drives both the timeline and the form panel. */
export const KYC_PHASE_ONE_STEPS: KycStepMeta[] = [
  {
    id: 1,
    timelineTitle: 'BVN/NIN verification',
    timelineDescription: 'Select a method to continue.',
    path: KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ROOT,
  },
  {
    id: 2,
    timelineTitle: 'Face verification',
    timelineDescription: 'We need a quick face verification. ',
    path: KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.ROOT,
  },
  {
    id: 3,
    timelineTitle: 'Personal information',
    timelineDescription: 'Provide your personal information.',
    path: KYC_PHASE_ONE_ROUTES.PERSONAL_INFORMATION,
  },
  {
    id: 4,
    timelineTitle: 'ID information',
    timelineDescription: 'Upload required documents and details.',
    path: KYC_PHASE_ONE_ROUTES.ID_AND_BANK_INFORMATION,
  },
  {
    id: 5,
    timelineTitle: 'Indemnity',
    timelineDescription: 'Accept to continue.',
    path: KYC_PHASE_ONE_ROUTES.INDEMNITY,
  },
  {
    id: 6,
    timelineTitle: 'Data protection policy',
    timelineDescription: 'Accept to continue.',
    path: KYC_PHASE_ONE_ROUTES.DATA_PROTECTION_POLICY,
  },
];

/** Field definitions for the five plain data-entry steps (1-5); steps 6-8 have bespoke components. */

export const MARITAL_STATUS: SelectOption<'single' | 'married' | 'divorced' | 'widowed'>[] = [
  { value: 'single', label: 'Single' },
  { value: 'married', label: 'Married' },
  { value: 'divorced', label: 'Divorced' },
  { value: 'widowed', label: 'Widowed' },
];

export type ResidentStatus = 'RESIDENT' | 'NON_RESIDENT' | 'TEMPORARY_RESIDENCY';

export const RESIDENTIAL_STATUS: SelectOption<ResidentStatus>[] = [
  { value: 'RESIDENT', label: 'Resident' },
  { value: 'NON_RESIDENT', label: 'Non-Resident' },
  { value: 'TEMPORARY_RESIDENCY', label: 'Temporary Residency' },
];

export const NATIONALITIES = ['Nigeria'];

export const TITLES: SelectOption<'MR' | 'MRS'>[] = [
  { value: 'MR', label: 'Mr' },
  { value: 'MRS', label: 'Mrs' },
];

export type AnnualIncome = 'BELOW_3M' | 'RANGE_3M_10M' | 'RANGE_10M_20M' | 'ABOVE_20M';

export const ANNUAL_INCOME: SelectOption<AnnualIncome>[] = [
  { value: 'BELOW_3M', label: 'Below ₦1,000,000' },
  { value: 'RANGE_3M_10M', label: '₦1,000,000 - ₦5,000,000' },
  { value: 'RANGE_10M_20M', label: '₦5,000,000 - ₦20,000,000' },
  { value: 'ABOVE_20M', label: 'Above ₦20,000,000' },
];

export type SourceOfInvestmentFunds =
  | 'EMPLOYMENT'
  | 'BUSINESS'
  | 'SAVINGS'
  | 'INVESTMENT'
  | 'GIFT'
  | 'INHERITANCE'
  | 'PENSION'
  | 'OTHER';

export const SOURCE_OF_INVESTMENT_FUNDS: SelectOption<SourceOfInvestmentFunds>[] = [
  { value: 'EMPLOYMENT', label: 'Employment' },
  { value: 'BUSINESS', label: 'Business' },
  { value: 'SAVINGS', label: 'Savings' },
  { value: 'INVESTMENT', label: 'Investment' },
  { value: 'GIFT', label: 'Gift' },
  { value: 'INHERITANCE', label: 'Inheritance' },
  { value: 'PENSION', label: 'Pension' },
  { value: 'OTHER', label: 'Other' },
];

export type EmploymentStatus = 'FULL_TIME' | 'SELF_EMPLOYED' | 'UNEMPLOYED' | 'RETIRED';

export const EMPLOYMENT_STATUS: SelectOption<EmploymentStatus>[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'SELF_EMPLOYED', label: 'Self-Employed' },
  { value: 'RETIRED', label: 'Retired' },
];

export const EMPLOYMENT_INFO_EXTRA_FIELDS = new Map<EmploymentStatus, Field[]>([
  [
    'FULL_TIME',
    [
      {
        label: 'Company name',
        type: 'text',
        placeholder: 'eg. Blackcod Tech Ltd',
        options: [],
      },
      {
        label: 'Company address',
        type: 'text',
        placeholder: 'Enter address',
        options: [],
      },
      {
        label: 'Annual income',
        type: 'select',
        placeholder: 'Select option',
        options: ANNUAL_INCOME,
      },
      {
        label: 'Source of investment funds',
        type: 'select',
        placeholder: 'Select option',
        options: SOURCE_OF_INVESTMENT_FUNDS,
      },
    ],
  ],
  [
    'SELF_EMPLOYED',
    [
      {
        label: 'Business name',
        type: 'text',
        placeholder: 'eg. CampHQ',
        options: [],
      },
      {
        label: 'Business address',
        type: 'text',
        placeholder: 'Enter address',
        options: [],
      },
      {
        label: 'Annual turnover',
        type: 'select',
        placeholder: 'Select option',
        options: ANNUAL_INCOME,
      },
      {
        label: 'Nature of business',
        type: 'text',
        placeholder: 'eg: Retail',
        options: [],
      },
      {
        label: 'Business RC number',
        type: 'text',
        placeholder: 'eg. 01391301301',
        options: [],
      },
      {
        label: 'Date of business registration',
        type: 'date',
        placeholder: 'dd/mm/yyyy',
        options: [],
      },
      {
        label: 'Source of investment funds',
        type: 'select',
        placeholder: 'Select option',
        options: SOURCE_OF_INVESTMENT_FUNDS,
      },
    ],
  ],
  [
    'RETIRED',
    [
      {
        label: 'Last place of employment',
        type: 'text',
        placeholder: 'eg: Lagos Business School',
        options: [],
      },
      {
        label: 'Designation',
        type: 'text',
        placeholder: 'eg: Director',
        options: [],
      },
    ],
  ],
]);

export const NEXT_OF_KIN_RELATIONSHIPS: SelectOption<
  'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'RELATIVE' | 'FRIEND' | 'OTHER'
>[] = [
  { value: 'SPOUSE', label: 'Spouse' },
  { value: 'CHILD', label: 'Child' },
  { value: 'PARENT', label: 'Parent' },
  { value: 'SIBLING', label: 'Sibling' },
  { value: 'RELATIVE', label: 'Relative' },
  { value: 'FRIEND', label: 'Friend' },
  { value: 'OTHER', label: 'Other' },
];

export const NEX_OF_KIN_SOURCE_OF_INCOME: SelectOption<
  'EMPLOYMENT' | 'BUSINESS' | 'SAVINGS' | 'INVESTMENT' | 'INHERITANCE' | 'PENSION' | 'OTHER'
>[] = [
  { value: 'EMPLOYMENT', label: 'Employment' },
  { value: 'BUSINESS', label: 'Business' },
  { value: 'SAVINGS', label: 'Savings' },
  { value: 'INVESTMENT', label: 'Investment' },
  { value: 'INHERITANCE', label: 'Inheritance' },
  { value: 'PENSION', label: 'Pension' },
  { value: 'OTHER', label: 'Other' },
];

export const TAX_INFO_EXTRA_FIELDS = new Map<string, Field[]>([
  [
    'yes',
    [
      {
        label: 'Tax Identification Number (TIN)',
        type: 'text',
        placeholder: '',
        options: [],
      },
      {
        label: 'Client name',
        type: 'text',
        placeholder: 'Enter name',
        options: [],
      },
      {
        label: 'Date',
        type: 'date',
        placeholder: 'dd/mm/yyyy',
        options: [],
      },
      {
        label: '',
        type: 'file',
        placeholder: '',
        options: [],
      },
    ],
  ],
  [
    'no',
    [
      {
        label: 'Reason',
        type: 'text',
        placeholder: '',
        options: [],
      },
    ],
  ],
]);

export const IDENTIFICATION_TYPES: SelectOption<
  'PASSPORT' | 'DRIVERS_LICENSE' | 'NIN' | 'VOTERS_CARD'
>[] = [
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'DRIVERS_LICENSE', label: "Driver's License" },
  { value: 'NIN', label: 'National Identification Number' },
  { value: 'VOTERS_CARD', label: 'Voters Card' },
];

export enum FileType {
  MEANS_OF_IDENTIFICATION = 'MEANS_OF_IDENTIFICATION',
  INDEMNITY_SIGNATURE = 'INDEMNITY_SIGNATURE',
  DATA_PROTECTION_POLICY_SIGNATURE = 'DATA_PROTECTION_POLICY_SIGNATURE',
}
