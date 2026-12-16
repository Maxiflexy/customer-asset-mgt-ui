import {
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { FileUploadProgressService, IconService } from '../../../services';
import { Subscription } from 'rxjs';
import {
  FileConversionFormat,
  FileValidationError,
  UploadHandler,
  UploadOptions,
} from '../../../models';
import { DecimalPipe } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { FileValidationUtil } from '../../../utils';
import { UploadState } from '../../../enums';

@Component({
  selector: 'app-custom-file-input',
  imports: [DecimalPipe, MatIcon],
  templateUrl: './custom-file-input.html',
  styleUrl: './custom-file-input.scss',
})
export class CustomFileInput {
  private readonly fileUploadProgressService = inject(FileUploadProgressService);
  private readonly iconService = inject(IconService);
  // ---- Configuration inputs ----
  @Input() label = 'Click to upload';
  @Input() fieldName = 'File';
  @Input() optional = true;
  /** Overrides the auto-generated hint line, e.g. "PNG, JPG or JPEG (max. 800x400px)" */
  @Input() hint = '';
  @Input() acceptedTypes: string[] = ['image/png', 'image/jpeg', 'image/jpg'];
  @Input() maxSizeMB = 5;
  @Input() maxWidthPx: number | null = null;
  @Input() maxHeightPx: number | null = null;
  @Input() multiple = false;
  @Input() disabled = false;
  /** Real upload function; omit to fall back to a simulated progress ramp. */
  @Input() uploadHandler: UploadHandler | null = null;
  @Input() requestParams?: Record<string, any>;
  @Input() convertTo?: FileConversionFormat;
  @Input() uploadOptions?: UploadOptions;

  // ---- Outputs ----
  @Output() fileSelected = new EventEmitter<File>();
  @Output() fileUploaded = new EventEmitter<File>();
  @Output() uploadOutput = new EventEmitter<any>();
  @Output() fileRemovedEvent = new EventEmitter<void>();
  @Output() validationFailed = new EventEmitter<FileValidationError>();

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  readonly UploadState = UploadState;

  state = signal<UploadState>(UploadState.Idle);
  isDragging = false;
  progress = signal(0);
  errorMessage = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  /** Distinguishes "this file will never pass" from "the same file might succeed if we try again" */
  errorKind: 'validation' | 'upload' | null = null;

  private uploadSub: Subscription | null = null;

  private readonly icons = [
    {
      name: 'upload',
      path: 'assets/icons/upload.svg',
    },
    {
      name: 'delete',
      path: 'assets/icons/delete.svg',
    },
  ];

  private onChange: (value: File | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  // ---- ControlValueAccessor ----
  writeValue(value: File | null): void {
    if (!value) this.reset();
  }
  registerOnChange(fn: (value: File | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // ---- Display helpers ----
  /** "16 MB" — the configured ceiling, not derived from any particular file. */
  get maxSizeLabel(): string {
    return `${this.maxSizeMB} MB`;
  }

  /**
   * "6.4 MB" — bytes actually transferred so far. We don't get real byte
   * counts from the simulated uploader, so this is derived from `progress`
   * against the selected file's size; it's exact once `progress` hits 100.
   */
  get loadedSizeLabel(): string {
    if (!this.selectedFile) return FileValidationUtil.formatSizeLabel(0);
    const loadedBytes = this.selectedFile.size * (this.progress() / 100);
    return FileValidationUtil.formatSizeLabel(loadedBytes);
  }

  get isPdf(): boolean {
    return this.selectedFile?.type === 'application/pdf';
  }

  get acceptAttr(): string {
    return this.acceptedTypes.join(',');
  }

  get readableAcceptedTypes(): string {
    return FileValidationUtil.readableTypes(this.acceptedTypes);
  }

  /** Retry only makes sense once a file has cleared validation and the upload itself failed. */
  get canRetry(): boolean {
    return this.errorKind === 'upload' && !!this.selectedFile;
  }

  get computedHint(): string {
    return (
      this.hint ||
      FileValidationUtil.buildHint({
        acceptedTypes: this.acceptedTypes,
        maxSizeMB: this.maxSizeMB,
        maxWidthPx: this.maxWidthPx,
        maxHeightPx: this.maxHeightPx,
      })
    );
  }

  // ---- UI events ----
  openFileDialog(): void {
    if (this.disabled || this.state() === UploadState.Uploading) return;
    this.fileInputRef.nativeElement.click();
  }

  onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = ''; // allow re-selecting the same file
    if (file) this.handleFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.disabled || this.state() === UploadState.Uploading) return;
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    if (this.disabled || this.state() === UploadState.Uploading) return;
    const file = event.dataTransfer?.files?.[0];
    if (file) this.handleFile(file);
  }

  removeFile(event?: Event): void {
    event?.stopPropagation();
    this.uploadSub?.unsubscribe();
    this.reset();
    this.onChange(null);
    this.fileRemovedEvent.emit();
  }

  retry(event?: Event): void {
    event?.stopPropagation();
    if (this.selectedFile) this.startUpload(this.selectedFile);
  }

  // ---- Core flow: validate -> select -> upload ----
  private async handleFile(file: File): Promise<void> {
    this.onTouched();
    this.errorMessage = '';
    this.state.set(UploadState.Validating);

    const result = await FileValidationUtil.validateFile(file, {
      acceptedTypes: this.acceptedTypes,
      maxSizeMB: this.maxSizeMB,
      maxWidthPx: this.maxWidthPx,
      maxHeightPx: this.maxHeightPx,
    });

    if (!result.valid) {
      this.state.set(UploadState.Error);
      this.errorMessage = result.message;
      this.errorKind = 'validation';
      this.validationFailed.emit({ file, message: result.message });
      return;
    }

    this.selectedFile = file;
    this.fileSelected.emit(file);
    this.onChange(file);

    if (file.type.startsWith('image/')) {
      this.previewUrl = await FileValidationUtil.readFileAsDataUrl(file);
    }

    this.startUpload(file);
  }

  private startUpload(file: File): void {
    this.state.set(UploadState.Uploading);
    this.progress.set(0);
    this.errorMessage = '';
    this.errorKind = null;

    const opts: UploadOptions = {
      requestParams: this.requestParams,
      convertTo: this.convertTo,
      ...this.uploadOptions,
    };

    this.uploadSub?.unsubscribe();
    this.uploadSub = this.fileUploadProgressService
      .upload(file, this.uploadHandler, opts)
      .subscribe({
        next: (event) => {
          this.progress.set(event.progress);

          if (event.type === 'done') {
            this.state.set(UploadState.Success);
            this.fileUploaded.emit(file);
            this.uploadOutput.emit(event.response);
          }
        },
        error: () => {
          this.state.set(UploadState.Error);
          this.errorMessage = 'Upload failed. Check your connection and try again.';
          this.errorKind = 'upload';
          this.validationFailed.emit({ file, message: this.errorMessage });
        },
      });
  }

  private reset(): void {
    this.state.set(UploadState.Idle);
    this.progress.set(0);
    this.errorMessage = '';
    this.errorKind = null;
    this.selectedFile = null;
    this.previewUrl = null;
  }

  ngOnDestroy(): void {
    this.uploadSub?.unsubscribe();
  }
}
