const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function validateField(field, value, mode = 'login') {
  const trimmed = typeof value === 'string' ? value.trim() : '';

  if (field === 'name' && mode === 'register') {
    if (!trimmed) return 'Please enter your full name.';
    if (trimmed.length < 2) return 'Name must be at least 2 characters long.';
    if (trimmed.length > 60) return 'Name must be 60 characters or fewer.';
    return '';
  }

  if (field === 'email') {
    if (!trimmed) return 'Please enter your email address.';
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Enter a valid email address (for example, student@learnverse.edu).';
    }
    return '';
  }

  if (field === 'password') {
    if (!value) return 'Please enter a password.';
    if (value.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (mode === 'register') {
      if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
        return 'Include at least one letter and one number for account security.';
      }
    }
    return '';
  }

  return '';
}

export function validateAuthForm(values, mode = 'login') {
  const errors = {};

  if (mode === 'register') {
    const nameErr = validateField('name', values.name, mode);
    if (nameErr) errors.name = nameErr;
  }

  const emailErr = validateField('email', values.email, mode);
  if (emailErr) errors.email = emailErr;

  const passwordErr = validateField('password', values.password, mode);
  if (passwordErr) errors.password = passwordErr;

  return errors;
}

export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: 'Enter password', tone: 'muted' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', tone: 'weak' };
  if (score === 2) return { score: 2, label: 'Fair', tone: 'fair' };
  if (score === 3) return { score: 3, label: 'Strong', tone: 'strong' };
  return { score: 4, label: 'Excellent', tone: 'excellent' };
}
