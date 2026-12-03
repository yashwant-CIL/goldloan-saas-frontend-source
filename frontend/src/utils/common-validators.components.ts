import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export class CustomValidators {
  /* ================= REQUIRED ================= */
  static required(required = true): ValidatorFn[] {
    return required ? [Validators.required] : [];
  }

  /* ================= LENGTH ================= */
  static minLength(length: number): ValidatorFn {
    return Validators.minLength(length);
  }

  static maxLength(length: number): ValidatorFn {
    return Validators.maxLength(length);
  }

  static exactLength(length: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      return control.value.length === length ? null : { exactLength: { requiredLength: length } };
    };
  }

  /* ================= BASIC PATTERNS ================= */
  static digitsOnly(): ValidatorFn {
    return Validators.pattern(/^\d+$/);
  }

  static alphaOnly(): ValidatorFn {
    return Validators.pattern(/^[A-Za-z]+$/);
  }

  static alphaNumeric(): ValidatorFn {
    return Validators.pattern(/^[A-Za-z0-9]+$/);
  }

  /* ================= FORMAT VALIDATORS ================= */
  static aadhaar(required = true): ValidatorFn[] {
    return [...(required ? [Validators.required] : []), Validators.pattern(/^\d{12}$/)];
  }

  static pan(required = true): ValidatorFn[] {
    return [
      ...(required ? [Validators.required] : []),
      Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/),
    ];
  }

  static mobile(required = true): ValidatorFn[] {
    return [...(required ? [Validators.required] : []), Validators.pattern(/^\d{10}$/)];
  }

  static email(required = true): ValidatorFn[] {
    return [...(required ? [Validators.required] : []), Validators.email];
  }

  static firstName(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) return null; // required handled separately

      const trimmed = value.trim();

      // multiple words
      if (trimmed.split(' ').length > 1) {
        return { multiWord: 'Only single word allowed' };
      }

      //  numbers or special chars
      if (!/^[A-Za-z]+$/.test(trimmed)) {
        return { invalidChars: 'Only alphabets allowed' };
      }

      //  length check
      if (trimmed.length < 2) {
        return { minLength: 'Minimum 2 characters required' };
      }

      if (trimmed.length > 30) {
        return { maxLength: 'Maximum 30 characters allowed' };
      }

      return null;
    };
  }
  /* ================= UPPERCASE AUTO FORMAT ================= */
  static forceUppercase(): ValidatorFn {
    return (control: AbstractControl): null => {
      if (!control.value) return null;
      const upper = control.value.toUpperCase();
      if (control.value !== upper) {
        control.setValue(upper, { emitEvent: false });
      }
      return null;
    };
  }

  /* ================= CHARACTER COUNT ================= */
  static charRange(min: number, max: number, required = true): ValidatorFn[] {
    return [
      ...(required ? [Validators.required] : []),
      Validators.minLength(min),
      Validators.maxLength(max),
    ];
  }

  static getError(control: AbstractControl | null, label: string): string | boolean {
    if (!control || !control.touched || !control.errors) return false;

    const e = control.errors;

    //  Custom validators FIRST (priority)
    if (e['multiWord']) return `${label} must be a single word`;
    if (e['invalidChars']) return `${label} must contain only alphabets`;
    if (e['minLengthCustom'])
      return `${label} must be at least ${e['minLengthCustom'].min} characters`;
    if (e['maxLengthCustom'])
      return `${label} cannot exceed ${e['maxLengthCustom'].max} characters`;

    //  Angular validators
    if (e['required']) return `${label} is required`;
    if (e['minlength']) return `${label} must be at least ${e['minlength'].requiredLength}`;
    if (e['maxlength']) return `${label} cannot exceed ${e['maxlength'].requiredLength}`;
    if (e['pattern']) return `Invalid ${label}`;
    if (e['email']) return `Invalid email format`;

    //  Custom business
    if (e['underAge']) return `Age must be 18+`;

    return `Invalid ${label}`;
  }
}
