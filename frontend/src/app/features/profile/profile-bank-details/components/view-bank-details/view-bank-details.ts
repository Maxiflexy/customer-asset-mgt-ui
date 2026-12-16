import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import {
  CustomButton,
  IconService,
  IIcon,
  InstitutionStore,
  SmSpinner,
} from '../../../../../shared';
import { ROUTE_PATHS } from '../../../../../core';
import { ProfileStore } from '../../../shared/store/profile.store';
import { IBankInformationResponse } from '../../../shared/models/profile.api.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-view-bank-details',
  imports: [MatIcon, CustomButton, SmSpinner, CommonModule],
  templateUrl: './view-bank-details.html',
  styleUrl: './view-bank-details.scss',
})
export class ViewBankDetails implements OnInit {
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  readonly institutionStore = inject(InstitutionStore);
  readonly profileStore = inject(ProfileStore);

  /** Resolved name from the name-enquiry (validation) call. */
  readonly accountName = signal<string | null>(null);
  readonly validating = signal(false);
  readonly validationFailed = signal(false);

  readonly icons: IIcon[] = [
    {
      name: 'profile',
      path: 'assets/icons/profile.svg',
    },
    {
      name: 'mark-sm',
      path: 'assets/icons/mark-sm.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    let bankInfo: IBankInformationResponse | null;

    try {
      await this.profileStore.getBankInformation();

      bankInfo = this.profileStore.bankInfo();
      if (!bankInfo) {
        this.goToForm();
        return;
      }
    } catch (error) {
      console.error('Failed to get bank information:', error);
      return;
    }
  }

  goToUpdate() {
    this.goToForm();
  }

  private goToForm() {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PROFILE.BANK_DETAILS.ENTER}`]);
  }
}
