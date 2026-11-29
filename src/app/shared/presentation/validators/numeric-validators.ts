import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Rejects values the API cannot store with the given number of decimal places. */
export const maxDecimals =
  (places: number): ValidatorFn =>
  (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;
    if (value === null || value === undefined || value === '') return null;
    const scaled = Number(value) * 10 ** places;
    return Math.abs(scaled - Math.round(scaled)) < 1e-6 ? null : { maxDecimals: { places } };
  };

/** Text that is not only blank spaces. */
export const notBlank: ValidatorFn = (control) =>
  typeof control.value === 'string' && control.value.length > 0 && !control.value.trim()
    ? { required: true }
    : null;
