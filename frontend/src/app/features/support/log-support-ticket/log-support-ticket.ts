import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatError } from '@angular/material/input';
import { form, required, submit } from '@angular/forms/signals';
import {
  AlertModal,
  BackButton,
  CustomButton,
  CustomInput,
  IAlertModal,
  MODAL_CONFIG,
} from '../../../shared';
import { ROUTE_PATHS } from '../../../core';
import { SupportStore } from '../store/support.store';

@Component({
  selector: 'app-log-support-ticket',
  imports: [BackButton, CustomInput, CustomButton, MatError],
  templateUrl: './log-support-ticket.html',
  styleUrl: './log-support-ticket.scss',
})
export class LogSupportTicket {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly store = inject(SupportStore);

  readonly ticketForm = form(signal({ title: '', description: '' }), (schemaPath) => {
    required(schemaPath.title, { message: 'Enquiry title is required' });
    required(schemaPath.description, { message: 'Description is required' });
  });

  readonly submitting = signal(false);

  async onSubmit() {
    await submit(this.ticketForm, async (f) => {
      try {
        await this.store.logTicket(f().value());
        this.openSuccess();
      } catch (error) {
        console.error('Failed to log support ticket:', error);
      }
    });
  }

  openSuccess() {
    const modalData: IAlertModal = {
      title: 'Ticket logged successfully.',
      subtitle:
        'You have successfully logged an enquiry and a feedback will be sent to your email.',
      img: 'assets/images/alerts/message-sent.png',
      solidBtnText: 'Close',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.solidBtnClick = () => {
      dialogRef.close();
      this.router.navigate(['/', ROUTE_PATHS.ROOT, ROUTE_PATHS.SUPPORT.ROOT]);
    };
  }
}
