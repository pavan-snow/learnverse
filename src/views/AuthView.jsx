import { useState } from 'react';
import { AuthField } from '../components/AuthField';
import { Icon, LearnverseLogo } from '../components/Icons';
import {
  getPasswordStrength,
  validateAuthForm,
  validateField,
} from '../utils/authValidation';

export function AuthView({
  mode,
  onSwitchMode,
  onLogin,
  onRegister,
  onDemoLogin,
  isSupabaseConfigured,
  authNotice,
}) {
  const isRegister = mode === 'register';

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(values.password);

  const handleModeSwitch = (nextMode) => {
    setErrors({});
    setTouched({});
    setSubmitError('');
    setInfoMessage('');
    onSwitchMode(nextMode);
  };

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSubmitError('');

    if (touched[field]) {
      const nextErr = validateField(field, nextValue, mode);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldErr = validateField(field, values[field], mode);
    setErrors((prev) => ({ ...prev, [field]: fieldErr }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setInfoMessage('');

    const validationErrors = validateAuthForm(values, mode);
    setErrors(validationErrors);
    setTouched({ name: true, email: true, password: true });

    if (Object.keys(validationErrors).length > 0) {
      setSubmitError('Please fix the highlighted fields before continuing.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const result = await onRegister(values);
        if (result?.requiresEmailConfirmation) {
          setInfoMessage(
            'Account created! Check your inbox to confirm your email address, then sign in.',
          );
          onSwitchMode('login');
        }
      } else {
        await onLogin(values);
      }
    } catch (err) {
      setSubmitError(err.message || 'Unable to complete authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lv-auth-shell">
      <div className="lv-ambient-glow glow-blue" aria-hidden="true" />
      <div className="lv-ambient-glow glow-purple" aria-hidden="true" />

      <div className="lv-auth-container">
        <aside className="lv-auth-showcase">
          <div className="lv-auth-brand">
            <LearnverseLogo size={42} />
            <div>
              <span className="lv-brand-name">LEARNVERSE</span>
              <span className="lv-brand-tag">AI Spatial Academy</span>
            </div>
          </div>

          <div className="lv-auth-hero">
            <span className="lv-welcome-pill">
              <span className="lv-pulse-dot" />
              <span>Student Access Portal</span>
            </span>
            <h1>
              Step into <span>3D spatial intelligence</span> learning.
            </h1>
            <p>
              Sign in or create your student account to access interactive 3D concept
              models, AI study synthesis, timed challenges, and cognitive analytics.
            </p>
          </div>

          <ul className="lv-auth-highlights">
            <li>
              <span className="lv-highlight-icon">
                <Icon name="cube" size={18} />
              </span>
              <div>
                <strong>3D Concept Explorer</strong>
                <span>Inspect layered spatial models in real time</span>
              </div>
            </li>
            <li>
              <span className="lv-highlight-icon">
                <Icon name="upload" size={18} />
              </span>
              <div>
                <strong>Upload-to-Learning AI</strong>
                <span>Turn slides & notes into smart flashcards</span>
              </div>
            </li>
            <li>
              <span className="lv-highlight-icon">
                <Icon name="shield" size={18} />
              </span>
              <div>
                <strong>
                  {isSupabaseConfigured
                    ? 'Supabase Auth Ready'
                    : 'Safe Development Mode'}
                </strong>
                <span>
                  {isSupabaseConfigured
                    ? 'Connected via environment configuration'
                    : 'Local student session active without exposing keys'}
                </span>
              </div>
            </li>
          </ul>
        </aside>

        <section className="lv-card lv-auth-card" aria-label={isRegister ? 'Student Registration' : 'Student Login'}>
          <div className="lv-auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`lv-auth-tab ${!isRegister ? 'is-active' : ''}`}
              onClick={() => handleModeSwitch('login')}
            >
              Student Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`lv-auth-tab ${isRegister ? 'is-active' : ''}`}
              onClick={() => handleModeSwitch('register')}
            >
              Create Account
            </button>
          </div>

          <div className="lv-auth-head">
            <h2>{isRegister ? 'Create your student account' : 'Welcome back, learner'}</h2>
            <p>
              {isRegister
                ? 'Start tracking mastery across 3D concepts and virtual challenges.'
                : 'Sign in with your LEARNVERSE student credentials to continue.'}
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="lv-dev-banner">
              <Icon name="shield" size={16} />
              <span>
                <strong>Development Auth Mode:</strong> Supabase keys are not set yet,
                so sign-in uses a safe local session without storing passwords.
              </span>
            </div>
          )}

          {(authNotice || infoMessage) && (
            <div className="lv-auth-alert is-info" role="status">
              <Icon name="check" size={16} />
              <span>{infoMessage || authNotice}</span>
            </div>
          )}

          {submitError && (
            <div className="lv-auth-alert is-error" role="alert">
              <span>{submitError}</span>
            </div>
          )}

          <form className="lv-auth-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <AuthField
                id="auth-name"
                name="name"
                label="Full Name"
                type="text"
                value={values.name}
                onChange={handleChange('name')}
                onBlur={handleBlur('name')}
                placeholder="Aarav Mehta"
                autoComplete="name"
                icon="user"
                error={errors.name}
              />
            )}

            <AuthField
              id="auth-email"
              name="email"
              label="Student Email"
              type="email"
              value={values.email}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              placeholder="student@learnverse.edu"
              autoComplete="email"
              icon="mail"
              error={errors.email}
            />

            <AuthField
              id="auth-password"
              name="password"
              label="Password"
              type="password"
              value={values.password}
              onChange={handleChange('password')}
              onBlur={handleBlur('password')}
              placeholder={isRegister ? 'Minimum 8 chars with a number' : 'Enter your password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              icon="lock"
              error={errors.password}
              showPasswordToggle
            />

            {isRegister && values.password.length > 0 && (
              <div className="lv-strength-row" aria-live="polite">
                <div className="lv-strength-bars">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`lv-strength-bar ${strength.score >= step ? `tone-${strength.tone}` : ''}`}
                    />
                  ))}
                </div>
                <span className={`lv-strength-label tone-${strength.tone}`}>
                  {strength.label}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="lv-btn lv-btn-primary lv-auth-submit"
              disabled={submitting}
            >
              <span>
                {submitting
                  ? isRegister
                    ? 'Creating Student Account...'
                    : 'Signing In...'
                  : isRegister
                    ? 'Create Student Account'
                    : 'Sign In to LEARNVERSE'}
              </span>
              <Icon name="arrow-right" size={16} />
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="lv-demo-divider">
              <span>or explore immediately</span>
              <button
                type="button"
                className="lv-btn lv-btn-secondary lv-auth-submit"
                onClick={onDemoLogin}
              >
                <Icon name="sparkles" size={16} />
                <span>Continue as Demo Student</span>
              </button>
            </div>
          )}

          <p className="lv-auth-footer-switch">
            {isRegister ? 'Already have an account?' : 'New to LEARNVERSE?'}{' '}
            <button
              type="button"
              className="lv-text-btn"
              onClick={() => handleModeSwitch(isRegister ? 'login' : 'register')}
            >
              {isRegister ? 'Sign in instead' : 'Create a student account'}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
