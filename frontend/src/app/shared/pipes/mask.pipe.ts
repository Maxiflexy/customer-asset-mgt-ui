import { Pipe, PipeTransform } from '@angular/core';

export type MaskType = 'email' | 'phone' | 'password' | 'creditCard' | 'generic';

export interface MaskOptions {
  /** Number of characters to keep visible at the start */
  visibleStart?: number;
  /** Number of characters to keep visible at the end */
  visibleEnd?: number;
  /** Character used for masking */
  maskChar?: string;
  /** Fixed number of mask characters to show (regardless of hidden length). If omitted, masks the exact hidden length. */
  fixedMaskLength?: number;
}

const DEFAULTS: Record<
  MaskType,
  Required<Pick<MaskOptions, 'visibleStart' | 'visibleEnd' | 'maskChar'>>
> = {
  email: { visibleStart: 3, visibleEnd: 2, maskChar: '*' },
  phone: { visibleStart: 2, visibleEnd: 2, maskChar: '*' },
  password: { visibleStart: 0, visibleEnd: 0, maskChar: '*' },
  creditCard: { visibleStart: 0, visibleEnd: 4, maskChar: '*' },
  generic: { visibleStart: 1, visibleEnd: 1, maskChar: '*' },
};

@Pipe({
  name: 'mask',
})
export class MaskPipe implements PipeTransform {
  transform(value: string, type: MaskType = 'generic', options: MaskOptions = {}): string {
    if (!value) return value;

    if (type === 'email') {
      return this.maskEmail(value, options);
    }

    return this.maskGeneric(value, options, DEFAULTS[type]);
  }

  private maskEmail(email: string, options: MaskOptions): string {
    const [localPart, domain] = email.split('@');

    // Not a valid email — fall back to generic masking on the whole string
    if (!domain) {
      return this.maskGeneric(email, options, DEFAULTS.generic);
    }

    const maskedLocal = this.maskGeneric(localPart, options, DEFAULTS.email);
    return `${maskedLocal}@${domain}`;
  }

  private maskGeneric(
    value: string,
    options: MaskOptions,
    fallback: Required<Pick<MaskOptions, 'visibleStart' | 'visibleEnd' | 'maskChar'>>,
  ): string {
    const visibleStart = options.visibleStart ?? fallback.visibleStart;
    const visibleEnd = options.visibleEnd ?? fallback.visibleEnd;
    const maskChar = options.maskChar ?? fallback.maskChar;

    const len = value.length;

    // Not enough characters to show both start and end safely — mask conservatively
    if (len <= visibleStart + visibleEnd) {
      const keep = Math.min(1, len);
      return value.charAt(0).padEnd(keep, '') + maskChar.repeat(Math.max(len - keep, 3));
    }

    const start = value.slice(0, visibleStart);
    const end = visibleEnd > 0 ? value.slice(-visibleEnd) : '';
    const hiddenLength = len - visibleStart - visibleEnd;
    const maskLength = options.fixedMaskLength ?? hiddenLength;

    return `${start}${maskChar.repeat(maskLength)}${end}`;
  }
}
