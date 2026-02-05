import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORAGE } from '../tokens/storage.token';

export type LanguageCode = 'es' | 'en';

type Dictionary = Record<string, string>;

const STORAGE_KEY = 'bodycalc.lang';

const TRANSLATIONS: Record<LanguageCode, Dictionary> = {
  es: {
    'app.title': 'BodyCalc',
    'app.subtitle': 'Estimación rápida y moderna',
    'controls.theme': 'Tema',
    'controls.language': 'Idioma',
    'controls.dark': 'Oscuro',
    'controls.light': 'Claro',
    'controls.units': 'Sistema',
    'controls.metric': 'Métrico (kg/cm)',
    'controls.imperial': 'Imperial (lb/in)',
    'controls.settings': 'Configuración',
    'controls.close': 'Cerrar',
    'hero.title': 'Calculadora de grasa corporal',
    'hero.lede': 'Estimación orientativa basada en edad, sexo, peso, altura y perímetros corporales. No sustituye evaluación clínica.',
    'form.age': 'Edad',
    'form.sex': 'Sexo',
    'form.activity': 'Nivel de actividad',
    'form.activity.sedentary': 'Sedentario',
    'form.activity.light': 'Ligero',
    'form.activity.moderate': 'Moderado',
    'form.activity.active': 'Activo',
    'form.activity.veryActive': 'Muy activo',
    'form.male': 'Hombre',
    'form.female': 'Mujer',
    'form.weight': 'Peso',
    'form.height': 'Altura',
    'form.neck': 'Contorno de cuello',
    'form.waist': 'Cintura',
    'form.hip': 'Contorno de cadera',
    'form.submit': 'Calcular',
    'form.hint': 'Completa los campos para ver el resultado.',
    'validation.required.age': 'La edad es obligatoria.',
    'validation.min.age': 'La edad mínima es 14.',
    'validation.max.age': 'La edad máxima es 99.',
    'validation.required.sex': 'Selecciona un sexo.',
    'validation.required.activity': 'Selecciona un nivel de actividad.',
    'validation.required.weight': 'El peso es obligatorio.',
    'validation.min.weight': 'El peso mínimo es 30 kg.',
    'validation.max.weight': 'El peso máximo es 250 kg.',
    'validation.required.height': 'La altura es obligatoria.',
    'validation.min.height': 'La altura mínima es 120 cm.',
    'validation.max.height': 'La altura máxima es 230 cm.',
    'validation.required.waist': 'La cintura es obligatoria.',
    'validation.min.waist': 'Mínimo 50 cm.',
    'validation.max.waist': 'Máximo 160 cm.',
    'validation.required.neck': 'El contorno de cuello es obligatorio.',
    'validation.min.neck': 'Mínimo 25 cm.',
    'validation.max.neck': 'Máximo 60 cm.',
    'validation.required.hip': 'El contorno de cadera es obligatorio en mujeres.',
    'validation.min.hip': 'Mínimo 60 cm.',
    'validation.max.hip': 'Máximo 160 cm.',
    'result.title': 'Resultado estimado',
    'result.bodyfat': 'Grasa corporal',
    'result.category': 'Categoría',
    'result.category.info': 'Categorías de grasa corporal',
    'result.category.athletic.label': 'Atlético / Atlética',
    'result.category.athletic.desc': 'Rango típico de deportistas con alta masa magra.',
    'result.category.fitness.label': 'Fitness',
    'result.category.fitness.desc': 'Nivel común en personas activas con buena composición corporal.',
    'result.category.average.label': 'Promedio',
    'result.category.average.desc': 'Rango habitual en población general.',
    'result.category.high.label': 'Alta',
    'result.category.high.desc': 'Porcentaje por encima de la media; puede requerir ajustes de hábitos.',
    'result.category.close': 'Cerrar',
    'result.empty.title': 'Aún no hay cálculo',
    'result.empty.body': 'Necesitamos datos válidos para estimar tu porcentaje.',
    'result.bmi': 'IMC',
    'result.method': 'Método',
    'result.method.value': 'Fórmula Navy (cuello, cintura, cadera)',
    'result.activity.note': 'Actividad aplicada',
    'result.activity.sedentary': 'Sedentario',
    'result.activity.light': 'Ligero',
    'result.activity.moderate': 'Moderado',
    'result.activity.active': 'Activo',
    'result.activity.veryActive': 'Muy activo',
    'result.calories.title': 'Calorías diarias',
    'result.calories.subtitle': 'Estimación según actividad',
    'result.calories.maintain': 'Mantener',
    'result.calories.loss': 'Bajar',
    'result.calories.gain': 'Subir',
    'result.calories.goal': 'Objetivo',
    'result.how.title': 'Cómo medir',
    'result.how.neck': 'Cuello: mide debajo de la nuez, sin apretar.',
    'result.how.waist': 'Cintura: mide a la altura del ombligo, sin apretar.',
    'result.how.hip': 'Cadera: contorno máximo de glúteos (solo mujeres).',
    'result.how.basic': 'Altura y peso: sin calzado, con ropa ligera.',
    'category.athletic.f': 'Atlética',
    'category.fitness': 'Fitness',
    'category.average': 'Promedio',
    'category.high': 'Alta',
    'category.athletic.m': 'Atlético',
  },
  en: {
    'app.title': 'BodyCalc',
    'app.subtitle': 'Quick, modern estimation',
    'controls.theme': 'Theme',
    'controls.language': 'Language',
    'controls.dark': 'Dark',
    'controls.light': 'Light',
    'controls.units': 'System',
    'controls.metric': 'Metric (kg/cm)',
    'controls.imperial': 'Imperial (lb/in)',
    'controls.settings': 'Settings',
    'controls.close': 'Close',
    'hero.title': 'Body fat calculator',
    'hero.lede': 'Approximate estimate based on age, sex, weight, height, and body circumferences. Not a clinical assessment.',
    'form.age': 'Age',
    'form.sex': 'Sex',
    'form.activity': 'Activity level',
    'form.activity.sedentary': 'Sedentary',
    'form.activity.light': 'Light',
    'form.activity.moderate': 'Moderate',
    'form.activity.active': 'Active',
    'form.activity.veryActive': 'Very active',
    'form.male': 'Male',
    'form.female': 'Female',
    'form.weight': 'Weight',
    'form.height': 'Height',
    'form.neck': 'Neck circumference',
    'form.waist': 'Waist',
    'form.hip': 'Hip circumference',
    'form.submit': 'Calculate',
    'form.hint': 'Fill out the fields to see the result.',
    'validation.required.age': 'Age is required.',
    'validation.min.age': 'Minimum age is 14.',
    'validation.max.age': 'Maximum age is 99.',
    'validation.required.sex': 'Select a sex.',
    'validation.required.activity': 'Select an activity level.',
    'validation.required.weight': 'Weight is required.',
    'validation.min.weight': 'Minimum weight is 30 kg.',
    'validation.max.weight': 'Maximum weight is 250 kg.',
    'validation.required.height': 'Height is required.',
    'validation.min.height': 'Minimum height is 120 cm.',
    'validation.max.height': 'Maximum height is 230 cm.',
    'validation.required.waist': 'Waist is required.',
    'validation.min.waist': 'Minimum 50 cm.',
    'validation.max.waist': 'Maximum 160 cm.',
    'validation.required.neck': 'Neck circumference is required.',
    'validation.min.neck': 'Minimum 25 cm.',
    'validation.max.neck': 'Maximum 60 cm.',
    'validation.required.hip': 'Hip circumference is required for women.',
    'validation.min.hip': 'Minimum 60 cm.',
    'validation.max.hip': 'Maximum 160 cm.',
    'result.title': 'Estimated result',
    'result.bodyfat': 'Body fat',
    'result.category': 'Category',
    'result.category.info': 'Body fat categories',
    'result.category.athletic.label': 'Athletic',
    'result.category.athletic.desc': 'Typical range for athletes with high lean mass.',
    'result.category.fitness.label': 'Fitness',
    'result.category.fitness.desc': 'Common level for active people with good body composition.',
    'result.category.average.label': 'Average',
    'result.category.average.desc': 'Typical range in the general population.',
    'result.category.high.label': 'High',
    'result.category.high.desc': 'Above-average percentage; may benefit from habit changes.',
    'result.category.close': 'Close',
    'result.empty.title': 'No calculation yet',
    'result.empty.body': 'We need valid data to estimate your percentage.',
    'result.bmi': 'BMI',
    'result.method': 'Method',
    'result.method.value': 'Navy formula (neck, waist, hip)',
    'result.activity.note': 'Activity applied',
    'result.activity.sedentary': 'Sedentary',
    'result.activity.light': 'Light',
    'result.activity.moderate': 'Moderate',
    'result.activity.active': 'Active',
    'result.activity.veryActive': 'Very active',
    'result.calories.title': 'Daily calories',
    'result.calories.subtitle': 'Estimated by activity',
    'result.calories.maintain': 'Maintain',
    'result.calories.loss': 'Lose',
    'result.calories.gain': 'Gain',
    'result.calories.goal': 'Goal',
    'result.how.title': 'How to measure',
    'result.how.neck': 'Neck: measure below the Adam’s apple without tightening.',
    'result.how.waist': 'Waist: measure at the navel level without tightening.',
    'result.how.hip': 'Hip: widest glute measurement (women only).',
    'result.how.basic': 'Height and weight: no shoes, light clothing.',
    'category.athletic.f': 'Athletic',
    'category.fitness': 'Fitness',
    'category.average': 'Average',
    'category.high': 'High',
    'category.athletic.m': 'Athletic',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(LOCAL_STORAGE);

  private readonly _language = signal<LanguageCode>(this.readInitialLanguage());
  readonly language = this._language.asReadonly();

  constructor() {
    effect(() => {
      const lang = this._language();
      this.document.documentElement.lang = lang;
      this.document.documentElement.dataset['lang'] = lang;
      this.storage?.setItem(STORAGE_KEY, lang);
    });
  }

  setLanguage(language: LanguageCode) {
    this._language.set(language);
  }

  t = (key: unknown) => {
    if (typeof key !== 'string') {
      return '';
    }
    const normalized = key.trim();
    const lang = this._language();
    const dictionary = TRANSLATIONS[lang] ?? TRANSLATIONS.es;
    if (dictionary[normalized]) {
      return dictionary[normalized];
    }
    return TRANSLATIONS.es[normalized] ?? TRANSLATIONS.en[normalized] ?? normalized;
  };

  private readInitialLanguage(): LanguageCode {
    const stored = this.storage?.getItem(STORAGE_KEY);
    if (stored === 'es' || stored === 'en') {
      return stored;
    }
    return 'es';
  }
}
