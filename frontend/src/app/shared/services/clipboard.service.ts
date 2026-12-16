// clipboard.service.ts
import { Injectable, OnDestroy, signal } from '@angular/core';
import Clipify from 'clipify';

@Injectable({
  providedIn: 'root', // Makes it a global singleton service
})
export class ClipboardService implements OnDestroy {
  private clipboard: any;
  copied = signal(false);
  private copiedTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Initialize Clipify when the app loads
    this.clipboard = new Clipify();
  }

  /**
   * Copies string text to the system clipboard with an expiration window.
   * @param text The string to copy
   * @param key Unique identifier for history tracking
   * @param expiryTime Duration in milliseconds before it expires from history
   */
  copyText(text: string, key: string, expiryTime: number = 60000): void {
    this.clipboard.copy({
      text: text,
      key: key,
      expiryTime: expiryTime,
    });

    this.copied.set(true);
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(false), 1500);
  }

  /**
   * Retrieves all unexpired clipboard actions from the session history.
   */
  getHistory(): any[] {
    return this.clipboard.getHistory();
  }

  ngOnDestroy(): void {
    // Clean up instances or listeners if the root context tears down
    this.clipboard = null;
  }
}
