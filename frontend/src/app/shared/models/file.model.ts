import { HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FileValidationError {
  file: File;
  message: string;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ValidationOptions {
  acceptedTypes: string[];
  maxSizeMB: number;
  maxWidthPx: number | null;
  maxHeightPx: number | null;
}

export interface ValidationResult {
  valid: boolean;
  message: string;
}

/** Emitted by FileUploadProgressService as an upload advances. */
export interface UploadProgressEvent<T = any> {
  type: 'progress' | 'done';
  progress: number;
  response?: T;
}

export type UploadPayload = File | FormData | Blob | string | ArrayBuffer;

export type FileConversionFormat =
  'base64' | 'dataUrl' | 'formData' | 'arrayBuffer' | 'text' | 'blob' | 'raw';

export interface UploadOptions {
  /** Optional request parameters object to be converted to query params using StringUtil.toUrlString() */
  requestParams?: Record<string, any>;
  /** Optional target format for converting the file payload prior to upload */
  convertTo?: FileConversionFormat;
  /** Field name used when converting payload to FormData (defaults to 'file') */
  formDataKey?: string;
  /** Custom file name used when converting payload to FormData or File */
  fileName?: string;
}

export type UploadHandler<T = any> = (
  filePayload: T,
  requestParams?: any,
  queryString?: string,
) => Observable<HttpEvent<unknown>>;

export interface FileUploadApiResponse {
  fileId: string;
  fileType: string;
  storageProvider: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  downloadUrl: string;
}
