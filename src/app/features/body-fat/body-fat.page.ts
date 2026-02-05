import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormField, form, hidden, required, submit, validate } from '@angular/forms/signals';
import { I18nService } from '../../core/services/i18n.service';
import { MeasurementService, UnitSystem } from '../../core/services/measurement.service';

@Component({
  selector: 'app-body-fat-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, FormField],
  templateUrl: './body-fat.page.html',
  styleUrl: './body-fat.page.scss',
  host: {
    class: 'body-fat-page',
  },
})
export class BodyFatPage {
  protected readonly i18n = inject(I18nService);
  protected readonly units = inject(MeasurementService);
  private readonly lastUnit = signal<UnitSystem>(this.units.system());

  private readonly model = signal({
    age: '' as number | '',
    sex: 'male' as 'male' | 'female',
    activity: 'sedentary' as 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive' | '',
    weightKg: '' as number | '',
    heightCm: '' as number | '',
    waistCm: '' as number | '',
    neckCm: '' as number | '',
    hipCm: '' as number | '',
  });

  protected readonly form = form(this.model, (schema) => {
    required(schema.age, { message: 'validation.required.age' });
    validate(schema.age, ({ value }) => rangeError(value(), { min: 14, max: 99 }, 'age'));

    required(schema.sex, { message: 'validation.required.sex' });
    required(schema.activity, { message: 'validation.required.activity' });

    required(schema.weightKg, { message: 'validation.required.weight' });
    validate(schema.weightKg, ({ value }) => this.rangeForUnits(value(), 'weight'));

    required(schema.heightCm, { message: 'validation.required.height' });
    validate(schema.heightCm, ({ value }) => this.rangeForUnits(value(), 'height'));

    required(schema.waistCm, { message: 'validation.required.waist' });
    validate(schema.waistCm, ({ value }) => this.rangeForUnits(value(), 'waist'));

    required(schema.neckCm, { message: 'validation.required.neck' });
    validate(schema.neckCm, ({ value }) => this.rangeForUnits(value(), 'neck'));

    required(schema.hipCm, {
      message: 'validation.required.hip',
      when: ({ valueOf }) => valueOf(schema.sex) === 'female',
    });
    validate(schema.hipCm, ({ value }) => this.rangeForUnits(value(), 'hip'));
    hidden(schema.hipCm, ({ valueOf }) => valueOf(schema.sex) !== 'female');
  });

  constructor() {
    effect(() => {
      const current = this.units.system();
      const previous = this.lastUnit();
      if (current === previous) {
        return;
      }
      this.model.update((model) => convertModelUnits(model, previous, current, this.units));
      this.lastUnit.set(current);
    });
  }

  protected readonly bmi = computed(() => {
    const { weightKg, heightCm } = this.model();
    const weight = this.toMetricWeight(toNumber(weightKg));
    const height = this.toMetricLength(toNumber(heightCm));
    if (weight === null || height === null) return null;
    const heightM = height / 100;
    if (heightM <= 0) return null;
    return weight / (heightM * heightM);
  });

  protected readonly bodyFat = computed(() => {
    const { sex, activity, heightCm, waistCm, neckCm, hipCm } = this.model();
    const heightIn = this.toInches(toNumber(heightCm));
    const waistIn = this.toInches(toNumber(waistCm));
    const neckIn = this.toInches(toNumber(neckCm));
    const hipIn = this.toInches(toNumber(hipCm));
    if (heightIn === null || waistIn === null || neckIn === null || activity === '') {
      return null;
    }
    if (sex === 'female' && hipIn === null) return null;
    const log10 = Math.log10;
    if (sex === 'female') {
      const hipValue = hipIn;
      if (hipValue === null) return null;
      const diff = waistIn + hipValue - neckIn;
      if (diff <= 0) return null;
      const result = 163.205 * log10(diff) - 97.684 * log10(heightIn) - 78.387;
      return clamp(result, 2, 60);
    }
    const diff = waistIn - neckIn;
    if (diff <= 0) return null;
    const result = 86.010 * log10(diff) - 70.041 * log10(heightIn) + 36.76;
    return clamp(result, 2, 60);
  });

  protected readonly category = computed(() => {
    const fat = this.bodyFat();
    const sex = this.model().sex;
    if (fat === null) return null;
    if (sex === 'female') {
      if (fat < 21) return this.i18n.t('category.athletic.f');
      if (fat < 25) return this.i18n.t('category.fitness');
      if (fat < 32) return this.i18n.t('category.average');
      return this.i18n.t('category.high');
    }
    if (fat < 14) return this.i18n.t('category.athletic.m');
    if (fat < 18) return this.i18n.t('category.fitness');
    if (fat < 25) return this.i18n.t('category.average');
    return this.i18n.t('category.high');
  });

  protected readonly showResults = computed(() => this.form().valid() && this.form().dirty());

  protected readonly weightUnitLabel = computed(() => (this.units.system() === 'metric' ? 'kg' : 'lb'));
  protected readonly lengthUnitLabel = computed(() => (this.units.system() === 'metric' ? 'cm' : 'in'));
  protected readonly weightPlaceholder = computed(() => (this.units.system() === 'metric' ? '70' : '154'));
  protected readonly heightPlaceholder = computed(() => (this.units.system() === 'metric' ? '170' : '67'));
  protected readonly waistPlaceholder = computed(() => (this.units.system() === 'metric' ? '78' : '31'));
  protected readonly neckPlaceholder = computed(() => (this.units.system() === 'metric' ? '38' : '15'));
  protected readonly hipPlaceholder = computed(() => (this.units.system() === 'metric' ? '98' : '39'));
  protected readonly activityNote = computed(() => {
    const activity = this.model().activity;
    if (activity === 'light') return this.i18n.t('result.activity.light');
    if (activity === 'moderate') return this.i18n.t('result.activity.moderate');
    if (activity === 'active') return this.i18n.t('result.activity.active');
    if (activity === 'veryActive') return this.i18n.t('result.activity.veryActive');
    return this.i18n.t('result.activity.sedentary');
  });

  protected readonly activityLabel = computed(() => {
    const activity = this.model().activity;
    if (activity === 'light') return this.i18n.t('form.activity.light');
    if (activity === 'moderate') return this.i18n.t('form.activity.moderate');
    if (activity === 'active') return this.i18n.t('form.activity.active');
    if (activity === 'veryActive') return this.i18n.t('form.activity.veryActive');
    return this.i18n.t('form.activity.sedentary');
  });

  protected readonly calorieGoal = signal<'loss' | 'maintain' | 'gain'>('maintain');
  protected readonly isCategoryOpen = signal(false);

  protected readonly maintenanceCalories = computed(() => {
    const { age, sex, activity, weightKg, heightCm } = this.model();
    const parsedAge = toNumber(age);
    const weight = this.toMetricWeight(toNumber(weightKg));
    const height = this.toMetricLength(toNumber(heightCm));
    if (parsedAge === null || weight === null || height === null || activity === '') return null;

    const bmr = sex === 'female'
      ? 10 * weight + 6.25 * height - 5 * parsedAge - 161
      : 10 * weight + 6.25 * height - 5 * parsedAge + 5;

    const factor = activity === 'veryActive'
      ? 1.9
      : activity === 'active'
        ? 1.725
        : activity === 'moderate'
          ? 1.55
          : activity === 'light'
            ? 1.375
            : 1.2;
    return Math.round(bmr * factor);
  });

  protected readonly caloriesLoss = computed(() => {
    const maintenance = this.maintenanceCalories();
    if (maintenance === null) return null;
    return Math.max(1200, Math.round(maintenance - 400));
  });

  protected readonly caloriesGain = computed(() => {
    const maintenance = this.maintenanceCalories();
    if (maintenance === null) return null;
    return Math.round(maintenance + 400);
  });

  protected readonly goalCalories = computed(() => {
    const goal = this.calorieGoal();
    if (goal === 'loss') return this.caloriesLoss();
    if (goal === 'gain') return this.caloriesGain();
    return this.maintenanceCalories();
  });

  protected setCalorieGoal(goal: 'loss' | 'maintain' | 'gain') {
    this.calorieGoal.set(goal);
  }

  protected setActivityFromSlider(event: Event) {
    const value = Number((event.target as HTMLInputElement | null)?.value ?? 0);
    const activity = value >= 4
      ? 'veryActive'
      : value >= 3
        ? 'active'
        : value >= 2
          ? 'moderate'
          : value >= 1
            ? 'light'
            : 'sedentary';
    this.form.activity().value.set(activity);
  }

  protected openCategoryInfo() {
    this.isCategoryOpen.set(true);
  }

  protected closeCategoryInfo() {
    this.isCategoryOpen.set(false);
  }

  protected onSubmit(event: Event) {
    event.preventDefault();
    submit(this.form, async () => undefined);
  }

  private rangeForUnits(value: number | '', field: 'weight' | 'height' | 'waist' | 'neck' | 'hip') {
    const rangesMetric = {
      weight: { min: 30, max: 250 },
      height: { min: 120, max: 230 },
      waist: { min: 50, max: 160 },
      neck: { min: 25, max: 60 },
      hip: { min: 60, max: 160 },
    } as const;

    const metricRange = rangesMetric[field];
    const min = this.units.system() === 'metric'
      ? metricRange.min
      : field === 'weight'
        ? this.units.toImperialWeight(metricRange.min)
        : this.units.toImperialLength(metricRange.min);
    const max = this.units.system() === 'metric'
      ? metricRange.max
      : field === 'weight'
        ? this.units.toImperialWeight(metricRange.max)
        : this.units.toImperialLength(metricRange.max);

    return rangeError(value, { min, max }, field);
  }

  private toMetricWeight(value: number | null) {
    if (value === null) return null;
    return this.units.system() === 'metric' ? value : this.units.toMetricWeight(value);
  }

  private toMetricLength(value: number | null) {
    if (value === null) return null;
    return this.units.system() === 'metric' ? value : this.units.toMetricLength(value);
  }

  private toInches(value: number | null) {
    if (value === null) return null;
    return this.units.system() === 'metric' ? this.units.toImperialLength(value) : value;
  }
}

function clamp(value: number, minValue: number, maxValue: number) {
  return Math.min(maxValue, Math.max(minValue, value));
}

function toNumber(value: number | '') {
  if (value === '') return null;
  if (Number.isNaN(value)) return null;
  return value;
}

function rangeError(
  value: number | '',
  range: { min: number; max: number },
  field: 'age' | 'weight' | 'height' | 'waist' | 'neck' | 'hip',
) {
  if (value === '') return null;
  if (value < range.min) return { kind: 'min', message: `validation.min.${field}` };
  if (value > range.max) return { kind: 'max', message: `validation.max.${field}` };
  return null;
}

function convertModelUnits(
  model: {
    age: number | '';
    sex: 'male' | 'female';
    weightKg: number | '';
    heightCm: number | '';
    waistCm: number | '';
    neckCm: number | '';
    hipCm: number | '';
    activity: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive' | '';
  },
  from: UnitSystem,
  to: UnitSystem,
  units: MeasurementService,
) {
  if (from === to) return model;
  const convertWeight = (value: number | '') => {
    if (value === '') return value;
    return from === 'metric' ? units.toImperialWeight(value) : units.toMetricWeight(value);
  };
  const convertLength = (value: number | '') => {
    if (value === '') return value;
    return from === 'metric' ? units.toImperialLength(value) : units.toMetricLength(value);
  };

  return {
    ...model,
    weightKg: convertWeight(model.weightKg),
    heightCm: convertLength(model.heightCm),
    waistCm: convertLength(model.waistCm),
    neckCm: convertLength(model.neckCm),
    hipCm: convertLength(model.hipCm),
  };
}
