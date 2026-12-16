import { Pipe, PipeTransform } from '@angular/core';
import { MoneyUtil } from '../utils';

@Pipe({
  name: 'money',
})
export class MoneyPipe implements PipeTransform {
  transform(value: number | string, currencySymbol = '₦'): unknown {
    return MoneyUtil.formatMoney(value, currencySymbol);
  }
}
