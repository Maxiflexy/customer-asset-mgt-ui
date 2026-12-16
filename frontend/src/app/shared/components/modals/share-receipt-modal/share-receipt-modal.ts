import { Component, computed, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgClass, TitleCasePipe } from '@angular/common';
import { ContentModal } from '../content-modal/content-modal';
import { CustomButton } from '../../custom-button/custom-button';
import { MoneyPipe } from '../../../pipes/money.pipe';
import { MomentPipe } from '../../../pipes/moment.pipe';
import { ReplacePipe } from '../../../pipes/replace.pipe';
import { SnackBarService } from '../../../services/snackbar.service';

export interface IShareReceiptModalData {
  transaction: {
    id: string;
    amount: number;
    transactionStatus: string;
    transactionDate: Date;
    transactionType: string;
  };
}

type ShareFormat = 'image' | 'pdf';

@Component({
  selector: 'app-share-receipt-modal',
  imports: [ContentModal, CustomButton, MoneyPipe, TitleCasePipe, NgClass, MomentPipe, ReplacePipe],
  templateUrl: './share-receipt-modal.html',
  styleUrl: './share-receipt-modal.scss',
})
export class ShareReceiptModal {
  private readonly dialogRef = inject(MatDialogRef<ShareReceiptModal>);
  private readonly data = inject<IShareReceiptModalData>(MAT_DIALOG_DATA);
  private readonly snackBarService = inject(SnackBarService);

  @ViewChild('receiptCard', { static: false }) private receiptCard?: ElementRef<HTMLElement>;

  readonly transaction = this.data.transaction;
  readonly currentDate = new Date();

  /** Which format is currently being generated (null = idle). */
  readonly activeFormat = signal<ShareFormat | null>(null);
  /** True while either button is working; used to disable both. */
  readonly sharing = computed(() => this.activeFormat() !== null);

  company = {
    name: 'Blackcod Asset Management Limited',
    logo: 'assets/images/logo/logo-light.svg',
  };

  get statusClass(): string {
    return `receipt-card--${(this.transaction.transactionStatus ?? 'pending').toLowerCase()}`;
  }

  close() {
    this.dialogRef.close();
  }

  async share(format: ShareFormat) {
    if (this.sharing() || !this.receiptCard) return;
    this.activeFormat.set(format);

    try {
      const element = this.receiptCard.nativeElement;
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(element, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        skipFonts: true,
      });

      let file: File;

      if (format === 'image') {
        file = await this.dataUrlToFile(dataUrl, 'transaction-receipt.png', 'image/png');
      } else {
        const { jsPDF } = await import('jspdf');
        const width = element.offsetWidth;
        const height = element.offsetHeight;
        const pdf = new jsPDF({
          orientation: width > height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [width, height],
          compress: true,
        });

        pdf.addImage(dataUrl, 'PNG', 0, 0, width, height, undefined, 'FAST');
        file = new File([pdf.output('blob')], 'transaction-receipt.pdf', {
          type: 'application/pdf',
        });
      }

      await this.shareOrDownload(file, format);
    } catch (error) {
      console.error('Failed to share receipt', error);
      this.snackBarService.openSnackBar('Failed to generate receipt', 'error');
    } finally {
      this.activeFormat.set(null);
    }
  }

  private async dataUrlToFile(dataUrl: string, fileName: string, mimeType: string): Promise<File> {
    const response = await fetch(dataUrl);
    const blob = await response.blob();

    return new File([blob], fileName, { type: mimeType });
  }

  private async shareOrDownload(file: File, format: ShareFormat) {
    const shareData: ShareData = {
      files: [file],
      title: 'Transaction receipt',
      text: `Transaction receipt ${this.transaction.id}`,
    };

    if (this.canShareFiles(file)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error: any) {
        if (error?.name === 'AbortError') return;

        console.error('Failed to share receipt', error);
      }
    }

    this.download(file);
    this.snackBarService.openSnackBar(
      `Receipt ${format === 'image' ? 'image' : 'PDF'} downloaded. You can now share it.`,
      'success',
    );
  }

  private canShareFiles(file: File): boolean {
    if (!navigator.share || typeof navigator.canShare !== 'function') return false;

    try {
      return navigator.canShare({ files: [file] });
    } catch {
      return false;
    }
  }

  private download(file: File) {
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = file.name;
    anchor.rel = 'noopener';

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
