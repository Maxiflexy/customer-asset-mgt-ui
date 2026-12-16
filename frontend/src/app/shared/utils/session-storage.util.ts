import * as CryptoJS from 'crypto-js';

let _key: CryptoJS.lib.WordArray | null = null;
let _iv: CryptoJS.lib.WordArray | null = null;

function deriveKeys(secret: string): void {
  _key = CryptoJS.SHA256(secret);
  _iv = CryptoJS.MD5(secret);
}

function keys(): { k: CryptoJS.lib.WordArray; iv: CryptoJS.lib.WordArray } {
  if (!_key || !_iv) throw new Error('SessionStorageUtil not configured. Ensure ConfigService has loaded before accessing session storage.');
  return { k: _key, iv: _iv };
}

export class SessionStorageUtil {
  static configure(secret: string): void {
    deriveKeys(secret);
  }

  static setItem(key: string, value: string): void {
    const { k, iv } = keys();
    const encrypted = CryptoJS.AES.encrypt(value, k, { iv }).toString();
    sessionStorage.setItem(key, encrypted);
  }

  static getItem(key: string): string | null {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    try {
      const { k, iv } = keys();
      return CryptoJS.AES.decrypt(raw, k, { iv }).toString(CryptoJS.enc.Utf8) || null;
    } catch {
      return null;
    }
  }

  static removeItem(key: string): void {
    sessionStorage.removeItem(key);
  }
}
