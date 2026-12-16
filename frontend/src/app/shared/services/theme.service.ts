import { Injectable, signal, computed, effect } from '@angular/core';
import { ThemePreference } from '../models';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly systemPrefersDark = signal(this.media.matches);

  readonly preference = signal<ThemePreference>(
    (localStorage.getItem('theme') as ThemePreference) ?? 'system',
  );

  readonly resolvedTheme = computed(() => {
    return this.preference() === 'system'
      ? this.systemPrefersDark()
        ? 'dark'
        : 'light'
      : this.preference();
  });

  constructor() {
    this.media.addEventListener('change', (e) => {
      this.systemPrefersDark.set(e.matches);
      this.setPreference('system');
    });

    effect(() => {
      // Reading resolvedTheme() here means this effect reruns whenever
      // EITHER the explicit preference OR the live system preference changes.
      document.documentElement.setAttribute('data-theme', this.resolvedTheme());

      // Only persist the user's explicit choice, not the resolved value —
      // so 'system' stays 'system' across reloads and keeps tracking the OS.
      localStorage.setItem('theme', this.preference());
    });
  }

  setPreference(pref: ThemePreference) {
    this.preference.set(pref);
  }
}
