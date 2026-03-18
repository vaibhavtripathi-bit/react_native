/**
 * ValidationUtils — input validation helpers.
 *
 * Used in the presentation layer before submitting forms.
 * Returns null on success, error string on failure.
 */

export function validateRequired(value: string, fieldName = 'Field'): string | null {
  if (!value.trim()) return `${fieldName} is required.`;
  return null;
}

export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Please enter a valid email address.';
  return null;
}

export function validatePhone(phone: string): string | null {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 10) return 'Please enter a valid phone number.';
  return null;
}

export function validateMinLength(value: string, min: number, fieldName = 'Field'): string | null {
  if (value.trim().length < min) return `${fieldName} must be at least ${min} characters.`;
  return null;
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
