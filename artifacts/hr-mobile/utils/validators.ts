/** Email / password / form validation helpers */

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-().]{7,20}$/.test(phone.trim());
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export interface FieldError {
  field: string;
  message: string;
}

export function validateSignIn(email: string, password: string): FieldError[] {
  const errors: FieldError[] = [];
  if (!isValidEmail(email)) errors.push({ field: "email", message: "Enter a valid email address." });
  if (!isValidPassword(password)) errors.push({ field: "password", message: "Password must be at least 6 characters." });
  return errors;
}

export function validateSignUp(
  email: string,
  password: string,
  confirmPassword: string
): FieldError[] {
  const errors = validateSignIn(email, password);
  if (password !== confirmPassword) {
    errors.push({ field: "confirmPassword", message: "Passwords do not match." });
  }
  return errors;
}
