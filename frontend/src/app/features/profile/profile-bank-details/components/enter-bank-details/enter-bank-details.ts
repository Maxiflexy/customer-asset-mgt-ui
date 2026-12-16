import { Component, computed, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatError } from '@angular/material/input';
import {
  AlertModal,
  CustomButton,
  CustomInput,
  IAlertModal,
  IconService,
  IIcon,
  InstitutionStore,
  MODAL_CONFIG,
  SelectOption,
} from '../../../../../shared';
import {
  form,
  maxLength,
  minLength,
  PathKind,
  required,
  SchemaPathTree,
  submit,
} from '@angular/forms/signals';
import { UpdateBankAccountDto } from '../../../shared/models/profile.api.model';
import { ProfileStore } from '../../../shared/store/profile.store';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ROUTE_PATHS } from '../../../../../core';
import { BankDetailsOtpModal } from '../bank-details-otp-modal/bank-details-otp-modal';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-enter-bank-details',
  imports: [CustomInput, CustomButton, MatError, MatIcon],
  templateUrl: './enter-bank-details.html',
  styleUrl: './enter-bank-details.scss',
})
export class EnterBankDetails implements OnInit, OnDestroy {
  private readonly iconService = inject(IconService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly institutionStore = inject(InstitutionStore);
  readonly profileStore = inject(ProfileStore);

  private readonly destroy$ = new Subject<void>();

  icons: IIcon[] = [
    {
      name: 'profile',
      path: 'assets/icons/profile.svg',
    },
    {
      name: 'mark-sm',
      path: 'assets/icons/mark-sm.svg',
    },
  ];
  banksOptions: SelectOption<string>[] = [];

  bankDetailsForm = form(
    signal<UpdateBankAccountDto>({
      bankName: '',
      bankCode: '',
      accountNumber: '',
      verificationCode: '',
    }),
    this.defineSchema,
  );

  private lastAttempted: { bankCode: string; accountNumber: string } | null = null;

  readonly isAccountPayloadComplete = computed(
    () =>
      /^\d{10}$/.test(this.bankDetailsForm.accountNumber().value()) &&
      !!this.bankDetailsForm.bankCode().value(),
  );

  constructor() {
    this.iconService.registerIcons(this.icons);

    effect((onCleanup) => {
      const accountNumber = this.bankDetailsForm.accountNumber().value();
      const bankCode = this.bankDetailsForm.bankCode().value();

      const isValidPayload = /^\d{10}$/.test(accountNumber) && !!bankCode;

      if (!isValidPayload) {
        if (this.lastAttempted) {
          this.lastAttempted = null;
        }
        return;
      }

      if (
        this.lastAttempted?.bankCode === bankCode &&
        this.lastAttempted?.accountNumber === accountNumber
      ) {
        return;
      }

      this.institutionStore.patchInstitutionStates({ response: null, error: null });

      if (this.institutionStore.loading()) {
        return;
      }

      const timer = setTimeout(async () => {
        this.lastAttempted = { bankCode, accountNumber };

        try {
          await this.institutionStore.validateAccount({ bankCode, accountNumber });
        } catch (error) {
          console.error('Failed to validate account:', error);
        }
      }, 600);

      onCleanup(() => clearTimeout(timer));
    });
  }

  async ngOnInit() {
    if (!this.profileStore.bankInfo()) {
      await this.getBankInformation();
    }
    await this.loadBanks();

    this.syncBankDetailsFromStore();
  }

  private async loadBanks() {
    try {
      await this.institutionStore.getBanks();

      this.banksOptions = this.institutionStore.banks().map((bank) => ({
        label: bank.bankName,
        value: bank.bankName,
      }));
    } catch (error) {
      console.error('Failed to load banks:', error);
    }
  }

  defineSchema(schemaPath: SchemaPathTree<UpdateBankAccountDto, PathKind.Root>) {
    required(schemaPath.bankName, { message: 'This field is required' });
    required(schemaPath.bankCode, { message: 'This field is required' });
    required(schemaPath.accountNumber, { message: 'This field is required' });
    minLength(schemaPath.accountNumber, 10, { message: 'Account number must be 10 digits' });
    maxLength(schemaPath.accountNumber, 10);
  }

  syncBankDetailsFromStore() {
    const bankInfo = this.profileStore.bankInfo();

    if (!bankInfo) return;

    const { bankCode, accountNumber, bankName } = bankInfo;

    this.bankDetailsForm.bankCode().value.set(bankCode);
    this.bankDetailsForm.accountNumber().value.set(accountNumber);
    this.bankDetailsForm.bankName().value.set(bankName);
  }

  async getBankInformation() {
    try {
      await this.profileStore.getBankInformation();
    } catch (error) {
      console.error('Failed to get bank information:', error);
    }
  }

  onSelectBank(bankName: string) {
    const bankCode = this.institutionStore
      .banks()
      .find((bank) => bank.bankName === bankName)?.bankCode;

    if (bankCode) {
      this.bankDetailsForm.bankCode().value.set(bankCode);
    }
  }

  async onSubmit() {
    await submit(this.bankDetailsForm, async (f) => {
      await this.profileStore.initiateUpdateBankInformation();

      const dialogRef = this.dialog.open(BankDetailsOtpModal, MODAL_CONFIG);

      dialogRef
        .afterClosed()
        .pipe(takeUntil(this.destroy$))
        .subscribe(async (response: { verificationCode: string } | undefined) => {
          if (!response?.verificationCode) return;
          f.verificationCode().value.set(response.verificationCode);
          try {
            await this.profileStore.updateBankInformation(f().value());
            this.openSuccess();
          } catch (error) {
            console.error('Failed to update bank information:', error);
          }
        });
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Bank details successfully submitted!',
      subtitle:
        "Thanks! Your bank details are under review. We'll let you know as soon as they're approved.",
      img: 'assets/images/alerts/success-lock.png',
      solidBtnText: 'Okay, got it',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = async () => {
      dialogRef.close();
      await this.refreshBankInformation();
      this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PROFILE.BANK_DETAILS.VIEW}`]);
    };
  }

  /** Keep the store fresh so the view page shows the just-updated details. */
  private async refreshBankInformation() {
    try {
      await this.profileStore.getBankInformation();
    } catch (error) {
      console.error('Failed to refresh bank information:', error);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
