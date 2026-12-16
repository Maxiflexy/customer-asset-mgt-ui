export type FieldType =
  | 'select'
  | 'search-select'
  | 'text'
  | 'password'
  | 'date'
  | 'file'
  | 'email'
  | 'number'
  | 'amount'
  | 'phone'
  | 'textarea';

export interface Field {
  label: string;
  type: FieldType;
  placeholder: string;
  options: SelectOption<any>[];
}

export type SelectOption<T> = {
  label: string;
  value: T;
};
