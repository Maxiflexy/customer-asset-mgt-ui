import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'replace',
})
export class ReplacePipe implements PipeTransform {
  transform(value: string | null | undefined, strToReplace: string, replacement: string): string {
    if (!value) return '';
    return value.replace(new RegExp(strToReplace, 'g'), replacement);
  }
}
