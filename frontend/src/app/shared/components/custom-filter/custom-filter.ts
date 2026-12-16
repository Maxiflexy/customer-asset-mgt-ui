import {
  Component,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  computed,
  inject,
  Input,
  Output,
  signal,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenuModule } from '@angular/material/menu';
import { form, FormField, required, validate } from '@angular/forms/signals';
import moment from 'moment';
import { CustomButton } from '../custom-button/custom-button';
import { CustomInput } from '../custom-input/custom-input';
import { IconService } from '../../services';
import {
  EMPTY_DROPDOWN_VALUE,
  FilterConfig,
  FilterDropdownConfig,
  FilterFormModel,
  FilterResult,
} from '../../models';

@Component({
  selector: 'app-custom-filter',
  imports: [CustomButton, CustomInput, FormField, MatIcon, MatMenuModule],
  templateUrl: './custom-filter.html',
  styleUrl: './custom-filter.scss',
})
export class CustomFilter implements OnChanges {
  private readonly iconService = inject(IconService);

  /** The mat-menu trigger; closed programmatically after Apply. */
  readonly menuTrigger = viewChild.required(MatMenuTrigger);

  @Input({ required: true }) config: FilterConfig = {};

  @Output() apply = new EventEmitter<FilterResult>();

  readonly dropdownConfigs = computed<FilterDropdownConfig[]>(() => this.config.dropdowns ?? []);

  readonly isDateRequired = computed(() => !!this.config.showDate && !!this.config.dateRequired);

  readonly filterForm = form<FilterFormModel>(
    signal<FilterFormModel>({ startDate: '', endDate: '', dropdowns: {} }),
    (schemaPath) => {
      // Only dates can be required today; dropdown filters are optional by design.
      required(schemaPath.startDate, {
        when: () => this.isDateRequired(),
        message: 'Start date is required',
      });
      required(schemaPath.endDate, {
        when: () => this.isDateRequired(),
        message: 'End date is required',
      });

      // The end date can never be before the start date, whichever is picked first.
      // Signal forms re-run this reactively whenever either value changes.
      validate(schemaPath.endDate, (ctx) => {
        const start = this.toDate(ctx.valueOf(schemaPath.startDate));
        const end = this.toDate(ctx.value());
        if (!start || !end || end >= start) return null;
        return {
          kind: 'endDateBeforeStart',
          message: 'End date cannot be earlier than start date',
        };
      });
    },
  );

  readonly applyDisabled = computed(() => this.filterForm().invalid());

  readonly currentDate = new Date();

  readonly minEndDate = computed(() => this.toDate(this.filterForm.startDate().value()));

  readonly maxStartDate = computed(() =>
    this.toDate(this.filterForm.endDate().value() || this.currentDate),
  );

  private readonly icons = [
    {
      name: 'filter',
      path: 'assets/icons/filter.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  /**
   * Signal forms only create child fields for keys present in the model value, so
   * every configured dropdown label must be seeded before its field is bound to.
   * The `config` input is not yet assigned while class field initializers run,
   * so seeding happens here, after inputs are set but before bindings evaluate.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['config']) return;

    this.filterForm().value.update((model) => ({
      ...model,
      dropdowns: Object.fromEntries(
        this.dropdownConfigs().map((d) => [
          d.field,
          model.dropdowns[d.field] ?? EMPTY_DROPDOWN_VALUE,
        ]),
      ),
    }));
  }

  onReset() {
    this.filterForm().reset(this.emptyModel());
    this.apply.emit(this.buildResult());
  }

  onApply() {
    if (this.applyDisabled()) return;

    this.apply.emit(this.buildResult());
    this.menuTrigger().closeMenu();
  }

  /** Coerces a field value (Date from the datepicker, or a stray string) to a Date, or null. */
  toDate(value: unknown): Date | null {
    if (!(value instanceof Date) && typeof value !== 'string') return null;
    const m = moment(value);
    return m.isValid() ? m.toDate() : null;
  }

  private emptyModel(): FilterFormModel {
    return {
      startDate: '',
      endDate: '',
      dropdowns: Object.fromEntries(
        this.dropdownConfigs().map((d) => [d.field, EMPTY_DROPDOWN_VALUE]),
      ),
    };
  }

  /** Flat record of only the active filters; null/empty values are excluded. Dates are 'DD/MM/YYYY'. */
  private buildResult(): FilterResult {
    const model = this.filterForm().value();
    const result: FilterResult = {};

    if (model.startDate) result['startDate'] = moment(model.startDate).format('DD/MM/YYYY');
    if (model.endDate) result['endDate'] = moment(model.endDate).format('DD/MM/YYYY');

    for (const [field, value] of Object.entries(model.dropdowns)) {
      if (value) result[field] = value;
    }

    return result;
  }
}
