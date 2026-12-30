/**
 * Shared Authentication Validation Rules
 * Used identically on frontend forms and backend /api/auth/* endpoints.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateFullName(fullName) {
  const clean = typeof fullName === 'string' ? fullName.trim() : '';
  if (!clean) return { valid: false, message: 'Full name is required.' };
  if (clean.length < 2) return { valid: false, message: 'Full name must be at least 2 characters.' };
  if (clean.length > 80) return { valid: false, message: 'Full name must be 80 characters or fewer.' };
  return { valid: true, value: clean, message: '' };
}

export function validateEmail(email) {
  const clean = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!clean) return { valid: false, message: 'Email address is required.' };
  if (clean.length > 254 || !EMAIL_RE.test(clean)) {
    return { valid: false, message: 'Enter a valid email address.' };
  }
  return { valid: true, value: clean, message: '' };
}

export function validatePassword(password) {
  if (typeof password !== 'string' || !password) {
    return { valid: false, message: 'Password is required.' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters.' };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password must be 128 characters or fewer.' };
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include uppercase, lowercase, and at least one number.'
    };
  }
  return { valid: true, message: '' };
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return { valid: false, message: 'Please confirm your password.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, message: 'Passwords do not match.' };
  }
  return { valid: true, message: '' };
}

export function validateLoginInput({ email, password } = {}) {
  const errors = {};
  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) errors.email = emailCheck.message;
  if (typeof password !== 'string' || !password) {
    errors.password = 'Password is required.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: { email: emailCheck.value || '' }
  };
}

export function validateRegistrationInput({ fullName, email, password, confirmPassword, acceptTerms = true } = {}) {
  const errors = {};
  const nameCheck = validateFullName(fullName);
  const emailCheck = validateEmail(email);
  const passCheck = validatePassword(password);
  const confirmCheck = validateConfirmPassword(password, confirmPassword);

  if (!nameCheck.valid) errors.fullName = nameCheck.message;
  if (!emailCheck.valid) errors.email = emailCheck.message;
  if (!passCheck.valid) errors.password = passCheck.message;
  if (!confirmCheck.valid) errors.confirmPassword = confirmCheck.message;
  if (!acceptTerms) errors.acceptTerms = 'You must agree to the Terms and Privacy Policy.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName: nameCheck.value || '',
      email: emailCheck.value || ''
    }
  };
}

export function validateResetPasswordInput({ password, confirmPassword } = {}) {
  const errors = {};
  const passCheck = validatePassword(password);
  const confirmCheck = validateConfirmPassword(password, confirmPassword);
  if (!passCheck.valid) errors.password = passCheck.message;
  if (!confirmCheck.valid) errors.confirmPassword = confirmCheck.message;
  return { valid: Object.keys(errors).length === 0, errors };
}
