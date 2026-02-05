import { effect, inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORAGE } from '../tokens/storage.token';

export type UnitSystem = 'metric' | 'imperial';

const STORAGE_KEY = 'bodycalc.units';
const KG_TO_LB = 2.2046226218;
const CM_TO_IN = 0.3937007874;

@Injectable({ providedIn: 'root' })
export class MeasurementService {
  private readonly storage = inject(LOCAL_STORAGE);
  private readonly _system = signal<UnitSystem>(this.readInitial());
  readonly system = this._system.asReadonly();

  constructor() {
    effect(() => {
      this.storage?.setItem(STORAGE_KEY, this._system());
    });
  }

  setSystem(system: UnitSystem) {
    this._system.set(system);
  }

  toMetricWeight(value: number) {
    return value / KG_TO_LB;
  }

  toImperialWeight(value: number) {
    return value * KG_TO_LB;
  }

  toMetricLength(value: number) {
    return value / CM_TO_IN;
  }

  toImperialLength(value: number) {
    return value * CM_TO_IN;
  }

  private readInitial(): UnitSystem {
    const stored = this.storage?.getItem(STORAGE_KEY);
    if (stored === 'metric' || stored === 'imperial') {
      return stored;
    }
    return 'metric';
  }
}
