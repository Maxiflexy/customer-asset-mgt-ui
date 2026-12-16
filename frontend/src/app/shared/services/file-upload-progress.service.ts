import { HttpEventType, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { from, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import {
  FileConversionFormat,
  UploadHandler,
  UploadOptions,
  UploadPayload,
  UploadProgressEvent,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class FileUploadProgressService {
  /**
   * Triggers file upload or simulation with support for optional request parameters
   * and automated file format conversion.
   */
  upload(
    file: UploadPayload,
    handler: UploadHandler | null,
    paramsOrOptions?: Record<string, any> | UploadOptions,
    options?: UploadOptions,
  ): Observable<UploadProgressEvent> {
    if (!handler) {
      return this.simulate();
    }

    let requestParams: Record<string, any> | undefined;
    let uploadOpts: UploadOptions | undefined;

    if (paramsOrOptions) {
      if (
        'requestParams' in paramsOrOptions ||
        'convertTo' in paramsOrOptions ||
        'formDataKey' in paramsOrOptions ||
        'fileName' in paramsOrOptions
      ) {
        uploadOpts = paramsOrOptions as UploadOptions;
        requestParams = uploadOpts.requestParams;
      } else {
        requestParams = paramsOrOptions as Record<string, any>;
      }
    }

    if (options) {
      uploadOpts = { ...uploadOpts, ...options };
      if (options.requestParams) {
        requestParams = options.requestParams;
      }
    }

    return this.uploadReal(file, handler, requestParams, uploadOpts);
  }

  private uploadReal(
    file: UploadPayload,
    handler: UploadHandler,
    requestParams?: Record<string, any>,
    options?: UploadOptions,
  ): Observable<UploadProgressEvent> {
    const targetFormat = options?.convertTo;
    const conversion$ =
      targetFormat && targetFormat !== 'raw'
        ? from(this.convertFile(file, targetFormat, options))
        : of(file);

    return conversion$.pipe(
      switchMap(
        (fileToUpload) =>
          new Observable<UploadProgressEvent>((subscriber) => {
            const sub = handler(fileToUpload, requestParams).subscribe({
              next: (event: any) => {
                if (event?.type === HttpEventType.UploadProgress) {
                  if (event.total) {
                    subscriber.next({
                      type: 'progress',
                      progress: Math.round((100 * event.loaded) / event.total),
                    });
                  }
                } else if (event?.type === HttpEventType.Response) {
                  subscriber.next({ type: 'done', progress: 100, response: event.body });
                  subscriber.complete();
                } else if (event?.type === 'done') {
                  subscriber.next(event);
                  subscriber.complete();
                }
              },
              error: (err: HttpErrorResponse) => subscriber.error(err),
            });
            return () => sub.unsubscribe();
          }),
      ),
    );
  }

  /**
   * Converts a given file payload (File, FormData, Blob, string) to the target format.
   */
  async convertFile(
    file: UploadPayload,
    targetFormat?: FileConversionFormat,
    options?: { formDataKey?: string; fileName?: string },
  ): Promise<UploadPayload> {
    if (!file || !targetFormat || targetFormat === 'raw') {
      return file;
    }

    // Unwrap payload if passed inside a wrapper object like { file: File }
    let rawPayload: any = file;
    if (
      rawPayload &&
      typeof rawPayload === 'object' &&
      !(rawPayload instanceof File) &&
      !(rawPayload instanceof Blob) &&
      !(rawPayload instanceof FormData)
    ) {
      if (rawPayload.file instanceof File || rawPayload.file instanceof Blob) {
        rawPayload = rawPayload.file;
      } else if (rawPayload.data instanceof File || rawPayload.data instanceof Blob) {
        rawPayload = rawPayload.data;
      } else if (rawPayload.blob instanceof File || rawPayload.blob instanceof Blob) {
        rawPayload = rawPayload.blob;
      }
    }

    try {
      switch (targetFormat) {
        case 'base64':
        case 'dataUrl': {
          if (rawPayload instanceof File || rawPayload instanceof Blob) {
            return await this.fileToBase64(rawPayload);
          }
          if (rawPayload instanceof FormData) {
            const extracted = this.extractFileFromFormData(rawPayload, options?.formDataKey);
            if (extracted) {
              return await this.fileToBase64(extracted);
            }
          }
          return String(rawPayload);
        }

        case 'formData':
          return await this.fileToFormData(
            rawPayload,
            options?.formDataKey || 'file',
            options?.fileName,
          );

        case 'arrayBuffer': {
          if (rawPayload instanceof File || rawPayload instanceof Blob) {
            return await this.fileToArrayBuffer(rawPayload);
          }
          if (rawPayload instanceof FormData) {
            const extracted = this.extractFileFromFormData(rawPayload, options?.formDataKey);
            if (extracted) {
              return await this.fileToArrayBuffer(extracted);
            }
          }
          if (typeof rawPayload === 'string') {
            const blob = this.base64ToFile(rawPayload, options?.fileName);
            return await this.fileToArrayBuffer(blob);
          }
          return rawPayload;
        }

        case 'text': {
          if (rawPayload instanceof File || rawPayload instanceof Blob) {
            return await this.fileToText(rawPayload);
          }
          if (rawPayload instanceof FormData) {
            const extracted = this.extractFileFromFormData(rawPayload, options?.formDataKey);
            if (extracted) {
              return await this.fileToText(extracted);
            }
          }
          return String(rawPayload);
        }

        case 'blob': {
          if (rawPayload instanceof Blob) {
            return rawPayload;
          }
          if (rawPayload instanceof FormData) {
            const extracted = this.extractFileFromFormData(rawPayload, options?.formDataKey);
            if (extracted) {
              return extracted;
            }
          }
          if (typeof rawPayload === 'string') {
            return this.base64ToFile(rawPayload, options?.fileName);
          }
          return rawPayload;
        }

        default:
          return rawPayload;
      }
    } catch (err) {
      console.error('FileUploadProgressService.convertFile error:', err);
      return file;
    }
  }

  private extractFileFromFormData(formData: FormData, key?: string): File | Blob | null {
    if (!formData || !(formData instanceof FormData)) {
      return null;
    }
    if (key && formData.has(key)) {
      const val = formData.get(key);
      if (val instanceof Blob) {
        return val;
      }
    }
    for (const val of formData.values()) {
      if (val instanceof Blob) {
        return val;
      }
    }
    return null;
  }

  fileToBase64(file: File | Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async fileToFormData(file: UploadPayload, key = 'file', fileName?: string): Promise<FormData> {
    const fieldKey = key || 'file';

    if (file instanceof FormData) {
      return file;
    }

    const formData = new FormData();

    let raw: any = file;
    if (raw && typeof raw === 'object' && !(raw instanceof File) && !(raw instanceof Blob)) {
      if (raw.file instanceof File || raw.file instanceof Blob) {
        raw = raw.file;
      } else if (raw.data instanceof File || raw.data instanceof Blob) {
        raw = raw.data;
      }
    }

    if (raw instanceof File) {
      formData.append(fieldKey, raw, fileName || raw.name);
    } else if (raw instanceof Blob) {
      formData.append(fieldKey, raw, fileName || 'file');
    } else if (typeof raw === 'string') {
      try {
        const fileObj = this.base64ToFile(raw, fileName || 'file.bin');
        formData.append(fieldKey, fileObj, fileName || fileObj.name || 'file.bin');
      } catch {
        const blob = new Blob([raw], { type: 'text/plain' });
        formData.append(fieldKey, blob, fileName || 'file.txt');
      }
    }
    return formData;
  }

  fileToArrayBuffer(file: File | Blob): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  }

  fileToText(file: File | Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  base64ToFile(base64: string, fileName = 'file.bin', mimeType?: string): File {
    if (!base64 || typeof base64 !== 'string') {
      return new File([], fileName, { type: mimeType || 'application/octet-stream' });
    }

    try {
      const arr = base64.split(',');
      const match = arr[0]?.match(/:(.*?);/);
      const mime = mimeType || (match ? match[1] : 'application/octet-stream');
      const dataStr = arr.length > 1 ? arr[1] : arr[0];
      const cleaned = dataStr.replace(/\s/g, '');
      const bstr = atob(cleaned);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], fileName, { type: mime });
    } catch {
      return new File([new Blob([base64])], fileName, {
        type: mimeType || 'text/plain',
      });
    }
  }

  /** Realistic-looking progress ramp so the component works without a backend wired up. */
  private simulate(): Observable<UploadProgressEvent> {
    return new Observable<UploadProgressEvent>((subscriber) => {
      let progress = 0;
      let timer: ReturnType<typeof setTimeout>;

      const step = () => {
        progress = Math.min(100, progress + Math.random() * 22 + 8);
        if (progress >= 100) {
          subscriber.next({ type: 'done', progress: 100 });
          subscriber.complete();
        } else {
          subscriber.next({ type: 'progress', progress });
          timer = setTimeout(step, 220);
        }
      };

      timer = setTimeout(step, 220);
      return () => clearTimeout(timer);
    });
  }
}
