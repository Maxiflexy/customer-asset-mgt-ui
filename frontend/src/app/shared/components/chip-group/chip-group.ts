import { Component, Input } from '@angular/core';
import { SelectOption } from '../../models';
import { CustomButton } from '../custom-button/custom-button';
import { MatError } from '@angular/material/input';

@Component({
  selector: 'app-chip-group',
  imports: [CustomButton, MatError],
  templateUrl: './chip-group.html',
  styleUrl: './chip-group.scss',
})
export class ChipGroup {
  @Input({ required: true }) label = '';
  @Input({ required: true }) options: SelectOption<any>[] = [];
  @Input({ required: true }) formField: any;

  selectOption(value: any) {
    this.formField().value.set(value);
    this.formField().markAsTouched();
  }

  isSelected(value: any): boolean {
    return this.formField().value() === value;
  }

  get hasError(): boolean {
    return this.formField().touched() && this.formField().invalid();
  }

  get errors(): { message: string }[] {
    return this.formField().errors() ?? [];
  }
}
