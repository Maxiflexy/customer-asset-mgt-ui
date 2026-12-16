import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class FormValidatorUtil {
  static readonly PHONE_REGEX = /^0[789][01]\d{8}$/;
  static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  static phoneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;

      return this.PHONE_REGEX.test(value) ? null : { invalidPhone: true };
    };
  }

  static matchValidator(
    firstControl: AbstractControl,
    secondControl: AbstractControl,
  ): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (firstControl?.value !== secondControl?.value) {
        return { match: true };
      }

      return null;
    };
  }
}
