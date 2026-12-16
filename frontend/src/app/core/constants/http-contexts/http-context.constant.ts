import { HttpContextToken } from '@angular/common/http';

export const REQUIRES_AUTH = new HttpContextToken<boolean>(() => false);
export const REQUIRES_ENCRYPTION = new HttpContextToken<boolean>(() => false);
export const RESPONSE_DECRYPTION = new HttpContextToken<boolean>(() => false);
