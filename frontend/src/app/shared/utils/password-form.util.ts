import {
  required,
  validate,
  PathKind,
  SchemaPathTree,
} from '@angular/forms/signals';
import { PasswordFormModel } from '../models/password-form.model';

export const PASSWORD_MIN_LENGTH = 12;

/**
 * Length used for the minimum-length rule: leading and trailing whitespace is
 * ignored, interior spaces count as normal characters. The password itself is
 * never trimmed — this only measures it.
 */
export function passwordLengthForValidation(value: string | null | undefined): number {
  return (value ?? '').trim().length;
}

export function definePasswordSchema<T extends PasswordFormModel>(
  schemaPath: SchemaPathTree<T, PathKind.Root>
) {
  required(schemaPath.password, { message: 'Password is required' });
  validate(schemaPath.password, ({ value }) => {
    const val = value() || '';
    if (!val) return null;
    const valid =
      passwordLengthForValidation(val) >= PASSWORD_MIN_LENGTH &&
      /[0-9]/.test(val) &&
      /[a-z]/.test(val) &&
      /[A-Z]/.test(val) &&
      (/[\!\@\#\$\%\^\&\*\(\)\_\+\-\=\[\]\{\}\;\:\'\"\\\|\,\.\<\>\/\?]/.test(val) ||
        /[^A-Za-z0-9]/.test(val));
    return valid ? null : { kind: 'passwordCriteria', message: 'Password criteria not met' };
  });

  required(schemaPath.confirmPassword, { message: 'Confirm password is required' });
  validate(schemaPath.confirmPassword, ({ value, valueOf }) => {
    const val = value() || '';
    if (!val) return null;
    return val === valueOf(schemaPath.password)
      ? null
      : { kind: 'passwordMismatch', message: 'Passwords do not match' };
  });
}
