import { SelectOption } from './input.model';

/** A single labelled dropdown filter (e.g. Status: active, pending, ...). */
export interface FilterDropdownConfig {
  /** Display label shown above the dropdown. */
  label: string;
  /** Key for this filter in the form model and in the emitted `FilterResult`. Must be unique. */
  field: string;
  options: SelectOption<any>[];
  placeholder?: string;
}

/** Configuration for the shared custom filter component. */
export interface FilterConfig {
  /** Show the start/end date fields. */
  showDate?: boolean;
  /** Both date fields become required; Apply stays disabled until they are filled. */
  dateRequired?: boolean;
  /** Any number of labelled dropdown filters. */
  dropdowns?: FilterDropdownConfig[];
}

/**
 * Emitted by the filter when Apply (or Reset) is clicked.
 *
 * A flat record of only the active filters — dates are keyed by `startDate`/`endDate`
 * and formatted as `'DD/MM/YYYY'`, dropdowns by their configured `field`. Any null or
 * empty value is excluded, so an untouched filter emits `{}` and the result can be
 * spread straight into a request payload, e.g.
 * `{ transactionType: 'ACCOUNT_FUNDING', startDate: '25/09/2026' }`.
 */
export interface FilterResult {
  [field: string]: any;
}

/** Internal shape of the filter form model. */
export interface FilterFormModel {
  startDate: string;
  endDate: string;
  dropdowns: Record<string, string>;
}

/** Value a dropdown resets to when nothing is selected. */
export const EMPTY_DROPDOWN_VALUE = '';
