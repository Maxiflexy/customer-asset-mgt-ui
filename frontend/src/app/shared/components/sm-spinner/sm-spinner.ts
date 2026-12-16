import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sm-spinner',
  imports: [],
  templateUrl: './sm-spinner.html',
  styleUrl: './sm-spinner.scss',
})
export class SmSpinner {
  @Input() color = 'text-brand-text-title';
}
