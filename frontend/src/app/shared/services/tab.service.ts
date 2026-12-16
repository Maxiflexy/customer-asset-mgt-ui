import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TabService<T> {
  private activeTab = signal<Map<string, T> | null>(null);

  setTab(key: string, tab: T) {
    const map = this.activeTab() || new Map<string, T>();
    map.set(key, tab);
    this.activeTab.set(map);
  }

  /**
   *
   * @param key The key to get the active tab for.
   * @returns The active tab for the given key.
   */
  getActiveTab(key: string) {
    const map = this.activeTab();
    return map?.get(key);
  }
}
