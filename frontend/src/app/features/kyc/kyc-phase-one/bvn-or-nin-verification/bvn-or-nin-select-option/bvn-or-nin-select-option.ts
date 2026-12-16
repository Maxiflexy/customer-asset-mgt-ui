import { Component } from '@angular/core';
import { OptionCard } from '../../../../../shared';
import { KYC_PHASE_ONE_ROUTES } from '../../../../../core';

@Component({
  selector: 'app-bvn-or-nin-select-option',
  imports: [OptionCard],
  templateUrl: './bvn-or-nin-select-option.html',
  styleUrl: './bvn-or-nin-select-option.scss',
})
export class BvnOrNinSelectOption {
  readonly enterBvnRoute = `../${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ENTER_BVN}`;
  readonly enterNINRoute = '';
}
