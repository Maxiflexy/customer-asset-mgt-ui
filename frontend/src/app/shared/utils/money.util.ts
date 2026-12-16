import { Injectable } from '@angular/core';

@Injectable()
export class MoneyUtil {
  /**
   * Sanitizes raw user input into a decimal amount string: digits, one optional
   * decimal point, and at most 2 decimal places. Everything else is stripped
   * (letters, commas, extra dots, third+ decimal digit).
   * Examples: '1a2.9.9x' -> '12.99', '1,250.505' -> '1250.50', '12.345' -> '12.34'.
   */
  public static sanitizeAmountInput(raw: string): string {
    let cleaned = (raw ?? '').replace(/[^\d.]/g, '');

    // Keep only the first dot, so pasted values can't create '1.2.3'.
    const dotIndex = cleaned.indexOf('.');
    if (dotIndex !== -1) {
      cleaned = cleaned.slice(0, dotIndex + 1) + cleaned.slice(dotIndex + 1).replace(/\./g, '');
    }

    // No digits at all ('...', 'abc') -> nothing meaningful to keep.
    if (!/\d/.test(cleaned)) {
      return '';
    }

    // Allow at most 2 decimal places.
    if (dotIndex !== -1) {
      const [intPart, decPart] = cleaned.split('.');
      cleaned = `${intPart}.${decPart.slice(0, 2)}`;
    }

    return cleaned;
  }

  /**
   * Formats a sanitized amount string for display: comma-groups the integer
   * part ('1250.5' -> '1,250.5'). When padDecimals is true, the fractional
   * part is padded/truncated to exactly 2 places ('1250.5' -> '1,250.50').
   * Returns '' for empty or all-dot input ('.', '').
   */
  public static formatAmountGrouping(sanitized: string, padDecimals = false): string {
    if (!sanitized || sanitized === '.') return '';

    const [intPart, decPart] = sanitized.split('.');
    const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const hasDot = sanitized.includes('.');

    // Preserve a just-typed trailing dot ('7.' stays '7.') unless padding on blur.
    if (!hasDot && !padDecimals) {
      return groupedInt;
    }
    const normalizedDec = (decPart ?? '').slice(0, 2);
    const paddedDec = padDecimals ? normalizedDec.padEnd(2, '0') : normalizedDec;
    return `${groupedInt}.${paddedDec}`;
  }

  public static formatMoneyShortForm(amount: number): string {
    if (amount >= 1000000000) {
      return '₦' + (amount / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
    }
    if (amount >= 1000000) {
      return '₦' + (amount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (amount >= 1000) {
      return '₦' + (amount / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return '₦' + amount.toString();
  }

  public static formatMoney(amount: any, symbol?: string): string {
    // Convert to number if it's a string or other types
    const numericAmount = Number(amount);

    // Check if the conversion resulted in a valid number
    if (isNaN(numericAmount)) {
      throw new TypeError('The provided amount is not a valid number');
    }

    // Format the number to two decimal places and add commas
    return `${symbol ?? '₦'}` + numericAmount.toFixed(2).replace(/(\d)(?=(\d{3})+\.)/g, '$1,');
  }

  public static formatToDecimal(amount: string): number {
    return parseFloat(amount.toString().replace(/[₦,]+/g, ''));
  }

  public static toMinorAmount(amount: number): number {
    return +(amount * 100).toFixed();
  }

  public static toMajorAmount(amount: any): any {
    if (amount !== 0 && (!amount || isNaN(amount))) {
      return '';
    } else {
      return parseFloat(amount) / 100;
    }
  }

  public static normalizeInputValue = (val: string): number => {
    const normalizedValue = val.split(',').join(''); // Removes commas
    return parseFloat(normalizedValue); // Ensures the result is a number
  };

  public static convertToK(num: any): string {
    if (num === 0) {
      return '0'; // Handle zero case
    } else if (!num) {
      return '';
    } else if (num < 1000) {
      return num.toString();
    } else if (num >= 1000 && num < 1000000) {
      return Math.floor(num / 1000) + 'K'; // Whole number for thousands
    } else if (num >= 1000000 && num < 1000000000) {
      return Math.floor(num / 1000000) + 'M'; // Whole number for millions
    } else if (num >= 1000000000 && num < 100000000000) {
      return Math.floor(num / 1000000000) + 'B'; // Whole number for billions
    } else {
      return Math.floor(num / 1000000000000) + 'T'; // Whole number for trillions
    }
  }
}
