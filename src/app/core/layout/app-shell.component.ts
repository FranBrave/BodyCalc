import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService, LanguageCode } from '../services/i18n.service';
import { MeasurementService, UnitSystem } from '../services/measurement.service';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  host: {
    class: 'app-shell',
  },
})
export class AppShellComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);
  protected readonly measurement = inject(MeasurementService);
  protected readonly isSettingsOpen = signal(false);

  protected onLanguageChange(event: Event) {
    const target = event.target as HTMLSelectElement | null;
    const value = (target?.value ?? 'es') as LanguageCode;
    this.i18n.setLanguage(value);
  }

  protected onUnitsChange(event: Event) {
    const target = event.target as HTMLSelectElement | null;
    const value = (target?.value ?? 'metric') as UnitSystem;
    this.measurement.setSystem(value);
  }

  protected openSettings() {
    this.isSettingsOpen.set(true);
  }

  protected closeSettings() {
    this.isSettingsOpen.set(false);
  }
}
