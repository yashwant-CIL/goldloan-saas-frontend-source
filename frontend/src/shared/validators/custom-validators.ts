import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validator for Indian mobile number
 * Format: +91 followed by exactly 10 digits
 */
export function mobileValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null; // Let required validator handle empty check
    }

    // Pattern: +91 followed by 10 digits (first digit 6-9)
    const mobilePattern = /^\+91[6-9]\d{9}$/;

    if (!mobilePattern.test(value)) {
      return {
        mobile: {
          message: 'Mobile must start with +91 followed by 10 digits (e.g., +919876543210)',
        },
      };
    }

    return null;
  };
}

/**
 * Custom validator for password strength
 * Requirements:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 number
 * - At least 1 special character
 */
export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null; // Let required validator handle empty check
    }

    const errors: string[] = [];

    if (value.length < 8) {
      errors.push('at least 8 characters');
    }

    if (!/[A-Z]/.test(value)) {
      errors.push('1 uppercase letter');
    }

    if (!/[a-z]/.test(value)) {
      errors.push('1 lowercase letter');
    }

    if (!/[0-9]/.test(value)) {
      errors.push('1 number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      errors.push('1 special character');
    }

    if (errors.length > 0) {
      return {
        password: {
          message: `Password must contain: ${errors.join(', ')}`,
        },
      };
    }

    return null;
  };
}

/**
 * Custom validator for name (not empty, only letters and spaces)
 */
export function nameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    // Only letters and spaces allowed
    const namePattern = /^[a-zA-Z\s]+$/;

    if (!namePattern.test(value.trim())) {
      return {
        name: {
          message: 'Name can only contain letters and spaces',
        },
      };
    }

    if (value.trim().length < 2) {
      return {
        name: {
          message: 'Name must be at least 2 characters',
        },
      };
    }

    return null;
  };
}
