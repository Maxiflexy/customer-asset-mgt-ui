import { Component } from '@angular/core';
import { BackButton, CustomInput } from '../../../shared';

@Component({
  selector: 'app-investment-calculator',
  imports: [BackButton, CustomInput],
  templateUrl: './investment-calculator.html',
  styleUrl: './investment-calculator.scss',
})
export class InvestmentCalculator {}
