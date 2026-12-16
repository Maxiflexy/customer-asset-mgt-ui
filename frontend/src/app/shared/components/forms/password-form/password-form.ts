import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  computed,
  effect,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { CustomInput } from '../../custom-input/custom-input';
import { MatIcon } from '@angular/material/icon';
import { IconService } from '../../../services';
import {
  definePasswordSchema,
  passwordLengthForValidation,
  PASSWORD_MIN_LENGTH,
} from '../../../utils';
import { PasswordFormModel } from '../../../models';

@Component({
  selector: 'app-password-form',
  imports: [CustomInput, MatIcon],
  templateUrl: './password-form.html',
  styleUrl: './password-form.scss',
})
export class PasswordForm {
  private readonly iconService = inject(IconService);

  @Input() passwordForm?: any;
  @Input() formGroup?: any;
  @Input() parentForm?: any;

  @Input() passwordLabel = 'Enter Password';
  @Input() confirmPasswordLabel = 'Confirm Password';
  @Input() passwordPlaceholder = '12-character Password';
  @Input() confirmPasswordPlaceholder = '12-character Password';
  @Input() showStrengthIndicator = true;
  @Input() showMatchIndicator = true;

  @Output() formChange = new EventEmitter<any>();
  @Output() valueChange = new EventEmitter<{ password: string; confirmPassword: string }>();
  @Output() passwordValid = new EventEmitter<boolean>();

  internalForm = form(
    signal<PasswordFormModel>({
      password: '',
      confirmPassword: '',
    }),
    definePasswordSchema,
  );

  private readonly icons = [
    { name: 'mark-xs', path: 'assets/icons/mark-xs.svg' },
    { name: 'mark-sm', path: 'assets/icons/mark-sm.svg' },
  ];

  get effectiveForm(): any {
    if (this.passwordForm) return this.passwordForm;
    if (this.formGroup && this.formGroup.password && this.formGroup.confirmPassword) {
      return this.formGroup;
    }
    if (this.parentForm && this.parentForm.password && this.parentForm.confirmPassword) {
      return this.parentForm;
    }
    return this.internalForm;
  }

  readonly passwordValue = computed(() => {
    const f = this.effectiveForm;
    if (!f || !f.password) return '';
    return f.password().value() || '';
  });

  readonly confirmPasswordValue = computed(() => {
    const f = this.effectiveForm;
    if (!f || !f.confirmPassword) return '';
    return f.confirmPassword().value() || '';
  });

  readonly hasMinLength = computed(
    () => passwordLengthForValidation(this.passwordValue()) >= PASSWORD_MIN_LENGTH,
  );
  readonly hasNumber = computed(() => /[0-9]/.test(this.passwordValue()));
  readonly hasLower = computed(() => /[a-z]/.test(this.passwordValue()));
  readonly hasUpper = computed(() => /[A-Z]/.test(this.passwordValue()));
  readonly hasSpecial = computed(
    () =>
      /[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>/?]/.test(this.passwordValue()) ||
      /[^A-Za-z0-9\s]/.test(this.passwordValue()),
  );

  readonly isPasswordCriteriaMet = computed(
    () =>
      this.hasMinLength() &&
      this.hasNumber() &&
      this.hasLower() &&
      this.hasUpper() &&
      this.hasSpecial(),
  );

  readonly isMatching = computed(
    () =>
      this.confirmPasswordValue().length > 0 &&
      this.passwordValue().length > 0 &&
      this.passwordValue() === this.confirmPasswordValue(),
  );

  readonly isValid = computed(() => {
    const f = this.effectiveForm;
    if (f && typeof f === 'function' && f()) {
      return f().valid();
    }
    return this.isPasswordCriteriaMet() && this.isMatching();
  });

  readonly strengthMetCount = computed(() => {
    let count = 0;
    if (this.hasMinLength()) count++;
    if (this.hasNumber()) count++;
    if (this.hasLower()) count++;
    if (this.hasUpper()) count++;
    if (this.hasSpecial()) count++;
    return count;
  });

  readonly strengthLevel = computed(() => {
    const count = this.strengthMetCount();
    if (count === 0) return 0;
    if (count <= 2) return 1;
    if (count <= 4) return 2;
    return 3;
  });

  readonly strengthColor = computed(() => {
    switch (this.strengthLevel()) {
      case 1:
        return '#DC2626';
      case 2:
        return '#F59E0B';
      case 3:
        return '#1AA551';
      default:
        return '#B5B2AE';
    }
  });

  readonly strengthLabel = computed(() => {
    switch (this.strengthLevel()) {
      case 1:
        return 'Weak';
      case 2:
        return 'Medium';
      case 3:
        return 'Strong';
      default:
        return '';
    }
  });

  constructor() {
    this.iconService.registerIcons(this.icons);

    effect(() => {
      const val = {
        password: this.passwordValue(),
        confirmPassword: this.confirmPasswordValue(),
      };
      const valid = this.isValid();

      this.valueChange.emit(val);
      this.passwordValid.emit(valid);
      this.formChange.emit(this.effectiveForm);
    });
  }
}
