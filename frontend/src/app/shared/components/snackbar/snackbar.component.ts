import { Component, Inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

export interface SnackBarData {
  message: string;
  type?: 'success' | 'error' | string;
}

@Component({
  selector: 'snack-bar-component',
  imports: [MatIcon],
  template: `<div
    class="snack-content"
    [class.success]="data?.type === 'success'"
    [class.error]="data?.type === 'error'"
  >
    <div class="flex items-center">
      <span class="status-icon">
        @if (data?.type === 'error') {
          <mat-icon class="icon-error">error</mat-icon>
        } @else {
          <mat-icon class="icon-success">check_circle</mat-icon>
        }
      </span>
      <span class="message">{{ data.message }}</span>
    </div>
    <span class="cancel-snack">
      <mat-icon (click)="snackBarRef.dismiss()">close</mat-icon>
    </span>
  </div>`,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .snack-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        overflow: hidden;
        padding: 16px 20px;
        border-radius: 8px;
        min-height: 48px;
        gap: 1rem;
        border: 1px solid var(--brand-border, transparent);
        background-color: var(--brand-card-bg-secondary);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        transition: all 0.2s ease-in-out;
      }

      /* Success state: tint green in dark mode, white in light mode */
      .snack-content.success,
      :host-context(.success) .snack-content {
        background-color: var(--snackbar-success-bg);
        border-color: var(--snackbar-success-border, rgba(26, 165, 81, 0.25));
      }

      /* Error state: tint crimson in both light and dark mode */
      .snack-content.error,
      :host-context(.error) .snack-content {
        background-color: var(--snackbar-error-bg);
        border-color: var(--snackbar-error-border);
      }

      .status-icon {
        margin-right: 12px;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .status-icon mat-icon {
        width: 24px !important;
        height: 24px !important;
        font-size: var(--font-size-2xl) !important;
      }

      .icon-success {
        color: var(--snackbar-success-text);
      }

      .icon-error {
        color: var(--snackbar-error-text);
      }

      .message {
        font-size: var(--font-size-sm);
        font-weight: 500;
        flex: 1;
        color: var(--brand-text-title);
      }

      .cancel-snack {
        cursor: pointer;
        padding: 4px;
        border-radius: 50%;
        transition: background-color 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .cancel-snack:hover {
        background-color: var(--brand-hover-overlay);
      }

      .cancel-snack mat-icon {
        width: 18px !important;
        height: 18px !important;
        font-size: var(--font-size-lg) !important;
        color: var(--brand-text-body);
      }
    `,
  ],
})
export class SnackBar {
  constructor(
    public snackBarRef: MatSnackBarRef<SnackBar>,
    @Inject(MAT_SNACK_BAR_DATA)
    public data: SnackBarData,
  ) {}
}
