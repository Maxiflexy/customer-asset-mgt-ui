import { Component, computed, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { FieldType, SelectOption } from '../../models';
import { MatSelectModule } from '@angular/material/select';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { IconService } from '../../services';
import { ReactiveFormsModule } from '@angular/forms';
import { NumberOnly } from '../../directives';
import { MoneyUtil } from '../../utils';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-custom-input',
  imports: [
    MatInputModule,
    MatIcon,
    MatSelectModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    ReactiveFormsModule,
    NumberOnly,
    FormField,
  ],
  templateUrl: './custom-input.html',
  styleUrl: './custom-input.scss',
})
export class CustomInput {
  private readonly iconService = inject(IconService);
  @Input({ required: true }) label = '';
  @Input() placeholder = '';
  @Input() icon = false;
  @Input() type: FieldType = 'text';
  @Input() disabled = false;
  /** Optional lower bound for date fields: blocks earlier days in the calendar and validates the value. */
  @Input() min?: Date | string | null;
  /** Optional upper bound for date fields: blocks later days in the calendar and validates the value. */
  @Input() max?: Date | string | null;
  @Input() options: Array<string | number | boolean | SelectOption<any>> = [];
  @Input() formField: any = form(signal(''));
  @Input() rows = 5;
  /** Prefix shown inside amount fields, e.g. '₦' or '$'. Not part of the value. */
  @Input() currencySymbol = '';

  @Output() select = new EventEmitter();

  showPassword = false;
  icons = [
    {
      name: 'calendar',
      path: 'assets/icons/calendar.svg',
    },
    {
      name: 'mail',
      path: 'assets/icons/mail.svg',
    },
  ];

  readonly searchText = signal('');

  /** What the user sees in amount fields: sanitized, comma-grouped text. */
  readonly amountDisplay = signal('');

  readonly filteredOptions = computed(() => {
    const query = this.searchText().toLowerCase().trim();
    if (!query) return this.options;
    return this.options.filter((option) =>
      this.getOptionLabel(option).toLowerCase().includes(query),
    );
  });

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  toggleType() {
    this.showPassword = !this.showPassword;
  }

  private isObjectOption(option: unknown): option is SelectOption<any> {
    return typeof option === 'object' && option !== null;
  }

  getOptionValue(option: any | SelectOption<any>) {
    return this.isObjectOption(option) ? option.value : option;
  }

  getOptionLabel(option: any | SelectOption<any>) {
    return this.isObjectOption(option) ? option.label : option;
  }

  onSelect(option: any | SelectOption<any>) {
    this.select.emit(this.getOptionValue(option));
  }

  onSearchInput(event: Event) {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  onSearchSelect(event: MatAutocompleteSelectedEvent) {
    const value = event.option.value;
    const option = this.options.find((o) => this.getOptionValue(o) === value);

    this.searchText.set(option ? this.getOptionLabel(option) : String(value));
    this.formField().value.set(value);
    this.select.emit(value);
  }

  onSearchBlur() {
    this.formField().markAsTouched();

    const current = this.formField().value();
    const isExactOption = this.options.some((o) => this.getOptionValue(o) === current);

    if (current !== '' && !isExactOption) {
      this.formField().value.set('');
      this.searchText.set('');
    }
  }

  onAmountInput(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const sanitized = MoneyUtil.sanitizeAmountInput(inputEl.value);
    const formatted = MoneyUtil.formatAmountGrouping(sanitized);

    this.amountDisplay.set(formatted);
    inputEl.value = formatted;

    // Keep the caret glued to the end — reformatting shifts it anyway and the
    // amount field is append-first in practice.
    inputEl.setSelectionRange(formatted.length, formatted.length);

    this.formField().value.set(this.amountToRawValue(sanitized));
  }

  onAmountBlur() {
    this.formField().markAsTouched();

    const display = this.amountDisplay();
    if (!display) return;

    const padded = MoneyUtil.formatAmountGrouping(display, true);
    this.amountDisplay.set(padded);
  }

  private amountToRawValue(sanitized: string): number | null {
    if (!sanitized || sanitized === '.') return null;
    const num = Number(sanitized);
    return Number.isNaN(num) ? null : num;
  }
}
