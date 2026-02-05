import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LOCAL_STORAGE } from '../tokens/storage.token';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'bodycalc.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(LOCAL_STORAGE);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly _theme = signal<ThemeMode>(this.readInitialTheme());
  readonly theme = this._theme.asReadonly();

  constructor() {
    effect(() => {
      const mode = this._theme();
      if (isPlatformBrowser(this.platformId) && this.document?.documentElement) {
        this.document.documentElement.dataset['theme'] = mode;
      }
      this.storage?.setItem(STORAGE_KEY, mode);
    });
  }

  setTheme(mode: ThemeMode) {
    this._theme.set(mode);
  }

  toggleTheme() {
    this._theme.update((mode) => (mode === 'dark' ? 'light' : 'dark'));
  }

  private readInitialTheme(): ThemeMode {
    const stored = this.storage?.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return 'dark';
  }
}
