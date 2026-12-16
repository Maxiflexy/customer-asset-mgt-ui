import { ImageDimensions, ValidationOptions, ValidationResult } from '../models';

export class FileValidationUtil {
  /**
   * Runs type -> size -> (image) dimension checks, in that order, stopping at
   * the first failure. Every message is written for the end user, not a log.
   */
  static async validateFile(file: File, opts: ValidationOptions): Promise<ValidationResult> {
    if (opts.acceptedTypes.length && !opts.acceptedTypes.includes(file.type)) {
      return {
        valid: false,
        message: `"${file.name}" isn't a supported file type. Use ${this.readableTypes(opts.acceptedTypes)}.`,
      };
    }

    const maxSizeBytes = opts.maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        message: `"${file.name}" is ${this.formatMB(file.size)}MB. The limit is ${opts.maxSizeMB}MB.`,
      };
    }

    if ((opts.maxWidthPx || opts.maxHeightPx) && file.type.startsWith('image/')) {
      const dims = await this.readImageDimensions(file);
      if (dims) {
        const tooWide = !!opts.maxWidthPx && dims.width > opts.maxWidthPx;
        const tooTall = !!opts.maxHeightPx && dims.height > opts.maxHeightPx;
        if (tooWide || tooTall) {
          return {
            valid: false,
            message: `Image is ${dims.width}x${dims.height}px. Max is ${opts.maxWidthPx}x${opts.maxHeightPx}px.`,
          };
        }
      }
    }

    return { valid: true, message: '' };
  }

  static readImageDimensions(file: File): Promise<ImageDimensions | null> {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        resolve(null);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
  }

  /** Base64 data URL, used for the thumbnail preview of image files. */
  static readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  static readableTypes(types: string[]): string {
    return types.map((t) => t.split('/')[1]?.toUpperCase() ?? t).join(', ');
  }

  static formatMB(bytes: number): string {
    return (bytes / (1024 * 1024)).toFixed(1);
  }

  /**
   * Compact size label for UI display, e.g. "6.4 MB" or "16 MB" — one decimal
   * below 10MB where precision reads as meaningful, whole numbers above it.
   */
  static formatSizeLabel(bytes: number): string {
    const mb = bytes / (1024 * 1024);
    const rounded = mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10;
    return `${rounded} MB`;
  }

  /** Auto-derived hint line, e.g. "PNG, JPEG (max. 800x400px)". */

  static buildHint(opts: ValidationOptions): string {
    const dims =
      opts.maxWidthPx && opts.maxHeightPx ? ` (max. ${opts.maxWidthPx}x${opts.maxHeightPx}px)` : '';
    const types = this.readableTypes(opts.acceptedTypes);
    return types ? `${types}${dims}` : '';
  }
}
