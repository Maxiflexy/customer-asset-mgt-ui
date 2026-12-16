import { Component, computed, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatError } from '@angular/material/input';
import { form, FormField, required, submit, validate } from '@angular/forms/signals';
import { firstValueFrom, isObservable, Observable } from 'rxjs';
import moment from 'moment';
import { ContentModal } from '../content-modal/content-modal';
import { CustomButton } from '../../custom-button/custom-button';
import { CustomInput } from '../../custom-input/custom-input';
import { DownloadStatementDates, IDownloadStatementModalData } from '../../../models';

@Component({
  selector: 'app-download-statement-modal',
  imports: [ContentModal, CustomButton, CustomInput, FormField, MatError],
  templateUrl: './download-statement-modal.html',
  styleUrl: './download-statement-modal.scss',
})
export class DownloadStatementModal {
  private readonly dialogRef = inject(MatDialogRef<DownloadStatementModal>, { optional: true });
  public readonly data = inject<IDownloadStatementModalData>(MAT_DIALOG_DATA, { optional: true });

  @Input() title?: string;
  @Input() onDownloadFn?: (dates: DownloadStatementDates) => Promise<any> | Observable<any> | void;

  @Output() download = new EventEmitter<DownloadStatementDates>();
  @Output() close = new EventEmitter<void>();

  readonly currentDate = new Date();
  readonly downloading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  get modalTitle(): string {
    return this.title || this.data?.title || 'Download Statement';
  }

  readonly statementForm = form<DownloadStatementDates>(
    signal<DownloadStatementDates>({
      startDate: this.data?.startDate || '',
      endDate: this.data?.endDate || '',
    }),
    (schemaPath) => {
      required(schemaPath.startDate, { message: 'Start date is required' });
      required(schemaPath.endDate, { message: 'End date is required' });

      validate(schemaPath.endDate, (ctx) => {
        const start = this.toDate(ctx.valueOf(schemaPath.startDate));
        const end = this.toDate(ctx.value());
        if (!start || !end || end >= start) return null;
        return { kind: 'endBeforeStart', message: 'End date cannot be before start date' };
      });
    },
  );

  readonly minEndDate = computed(() => this.toDate(this.statementForm.startDate().value()));
  readonly maxStartDate = computed(() =>
    this.toDate(this.statementForm.endDate().value() || this.currentDate),
  );

  onClose(): void {
    this.errorMessage.set(null);
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    this.close.emit();
  }

  async onDownload(): Promise<void> {
    await submit(this.statementForm, async (f) => {
      const dates = f().value() as DownloadStatementDates;
      this.downloading.set(true);
      this.errorMessage.set(null);

      const handler = this.onDownloadFn || this.data?.onDownload;

      try {
        if (handler) {
          const result = handler(dates);
          if (isObservable(result)) {
            await firstValueFrom(result);
          } else if (result && typeof (result as Promise<any>).then === 'function') {
            await result;
          }
        }

        this.download.emit(dates);

        if (this.dialogRef) {
          this.dialogRef.close(dates);
        }
      } catch (error: any) {
        let message = 'Failed to download statement';
        if (error?.error instanceof Blob) {
          try {
            const text = await error.error.text();
            const parsed = JSON.parse(text);
            message = parsed?.message || parsed?.error || message;
          } catch {
            // Keep default message
          }
        } else if (error?.error?.message) {
          message = error.error.message;
        } else if (error?.message) {
          message = error.message;
        } else if (typeof error === 'string') {
          message = error;
        }
        this.errorMessage.set(message);
        console.error('Failed to download statement', error);
      } finally {
        this.downloading.set(false);
      }

      return undefined;
    });
  }

  private toDate(value: unknown): Date | null {
    if (!(value instanceof Date) && typeof value !== 'string') return null;
    const m = moment(value);
    return m.isValid() ? m.toDate() : null;
  }
}
