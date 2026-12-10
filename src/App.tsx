/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2, X, User } from 'lucide-react';

type AuthMode = 'login' | 'signup' | 'verify-email' | 'username' | 'location' | 'photo';
type LegalDoc = 'privacy' | 'terms' | null;

export default function App() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [location, setLocation] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDoc>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '']);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const usernameInputRef = useRef<HTMLInputElement | null>(null);
  const locationInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!activeLegalDoc) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveLegalDoc(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLegalDoc]);

  useEffect(() => {
    if (mode === 'verify-email') {
      const timer = window.setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 50);
      return () => window.clearTimeout(timer);
    }
    if (mode === 'username') {
      const timer = window.setTimeout(() => {
        usernameInputRef.current?.focus();
      }, 50);
      return () => window.clearTimeout(timer);
    }
    if (mode === 'location') {
      const timer = window.setTimeout(() => {
        locationInputRef.current?.focus();
      }, 50);
      return () => window.clearTimeout(timer);
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setSubmittedNotice(null);
    if (
      nextMode !== 'verify-email' &&
      nextMode !== 'username' &&
      nextMode !== 'location' &&
      nextMode !== 'photo'
    ) {
      setPassword('');
      setShowPassword(false);
    }
    if (nextMode === 'login') {
      setOtpDigits(['', '', '', '', '']);
      setUsername('');
      setLocation('');
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
      setPhotoPreviewUrl(null);
      setPhotoFileName(null);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSubmittedNotice(null);

    const validTypes = ['image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError('Supported file formats are JPEG or PNG only.');
      e.target.value = '';
      return;
    }

    if (file.size >= 1024 * 1024) {
      setError('File size must be below 1MB.');
      e.target.value = '';
      return;
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setPhotoPreviewUrl(nextUrl);
    setPhotoFileName(file.name);
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      if (error) setError(null);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...otpDigits];
      const chars = cleaned.slice(0, 5 - index).split('');
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      setOtpDigits(next);
      if (error) setError(null);
      const focusIndex = Math.min(index + chars.length, 4);
      otpInputRefs.current[focusIndex]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (error) setError(null);

    if (index < 4) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        const next = [...otpDigits];
        next[index] = '';
        setOtpDigits(next);
      } else if (index > 0) {
        const next = [...otpDigits];
        next[index - 1] = '';
        setOtpDigits(next);
        otpInputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && index < 4) {
      otpInputRefs.current[index + 1]?.focus();
      e.preventDefault();
    }
  };

  const handleOtpPaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    const next = [...otpDigits];
    const chars = pasted.slice(0, 5 - index).split('');
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    setOtpDigits(next);
    if (error) setError(null);
    const focusIndex = Math.min(index + chars.length, 4);
    otpInputRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmittedNotice(null);

    if (mode === 'verify-email') {
      const code = otpDigits.join('');
      if (code.length < 5) {
        setError('Please enter the 5-digit verification code.');
        return;
      }

      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        setMode('username');
      }, 350);
      return;
    }

    if (mode === 'username') {
      const trimmedUsername = username.trim();
      if (!trimmedUsername) {
        setError('Please enter a username.');
        return;
      }
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(trimmedUsername)) {
        setError(
          'Username must be 3–24 characters using letters, numbers, or underscores.'
        );
        return;
      }

      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        setMode('location');
      }, 350);
      return;
    }

    if (mode === 'location') {
      const trimmedLocation = location.trim();
      if (!trimmedLocation) {
        setError('Please enter your location.');
        return;
      }

      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        setMode('photo');
      }, 350);
      return;
    }

    if (mode === 'photo') {
      if (!photoPreviewUrl) {
        photoInputRef.current?.click();
        return;
      }

      const displayName =
        `${firstName.trim()} ${lastName.trim()}`.trim() || username.trim() || 'there';
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        setSubmittedNotice(
          `Welcome to Pitchers, ${displayName}! Profile photo (${photoFileName}) saved.`
        );
      }, 350);
      return;
    }

    if (mode === 'signup') {
      if (!firstName.trim()) {
        setError('Please enter your first name.');
        return;
      }
      if (!lastName.trim()) {
        setError('Please enter your last name.');
        return;
      }
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (!agreedToTerms) {
        setError('Please agree to the Terms & Conditions.');
        return;
      }
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      if (mode === 'signup') {
        setOtpDigits(['', '', '', '', '']);
        setMode('verify-email');
      } else {
        setSubmittedNotice(`Ready to continue login for ${trimmedEmail}.`);
      }
    }, 350);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F7F8FA] flex flex-col justify-between">
      {/* Ambient soft background gradients matching the reference aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            'radial-gradient(circle at 22% 24%, rgba(247, 206, 46, 0.18) 0%, rgba(247, 206, 46, 0.06) 34%, rgba(247, 248, 250, 0) 64%)',
            'radial-gradient(circle at 82% 84%, rgba(226, 230, 238, 0.45) 0%, rgba(247, 248, 250, 0) 58%)',
          ].join(', '),
        }}
      />

      {/* Top Header */}
      <header className="relative z-10 flex w-full items-center justify-between px-6 py-5 sm:px-10 sm:py-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleModeSwitch('login');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-md"
        >
          <div
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F7CE2E] shadow-[0_4px_10px_rgba(247,206,46,0.32)]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-[#111827]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.5 16.5V7.5H10.6C12.55 7.5 13.75 8.55 13.75 10.3C13.75 12.05 12.55 13.1 10.6 13.1H8.4V16.5H6.5ZM8.4 11.45H10.35C11.3 11.45 11.85 11.0 11.85 10.3C11.85 9.6 11.3 9.15 10.35 9.15H8.4V11.45Z"
                fill="currentColor"
              />
              <rect x="15.3" y="10.2" width="1.85" height="6.3" rx="0.9" fill="currentColor" />
              <circle cx="16.225" cy="8.1" r="1.05" fill="currentColor" />
            </svg>
          </div>
          <span className="text-[15.5px] font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0">
            Pitchers
          </span>
        </a>

        <button
          type="button"
          onClick={() => handleModeSwitch(mode === 'login' ? 'signup' : 'login')}
          className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2 text-[12.5px] font-semibold text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-all duration-150 hover:bg-[#F9FAFB] hover:border-[#F7CE2E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {mode === 'login' ? 'Sign up' : 'Login'}
        </button>
      </header>

      {/* Main Centered Auth Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6 sm:px-6">
        {/* Centered Auth Card */}
        <section
        aria-labelledby="auth-heading"
        className="relative z-10 w-full max-w-[464px] rounded-[22px] bg-white px-7 py-9 sm:px-12 sm:py-12 shadow-[0_24px_64px_-12px_rgba(17,24,39,0.08),0_4px_20px_-4px_rgba(17,24,39,0.03)]"
      >
        {/* Heading & Subcopy */}
        <div className="mb-7 text-center">
          <h1
            id="auth-heading"
            className={
              mode === 'username' || mode === 'location' || mode === 'photo'
                ? 'mx-auto max-w-[360px] text-[26px] sm:text-[28px] font-bold tracking-[-0.025em] text-[#111827] leading-[1.2] text-balance'
                : 'text-[32px] font-bold tracking-[-0.03em] text-[#111827] leading-[1.15]'
            }
          >
            {mode === 'login'
              ? 'Login'
              : mode === 'signup'
                ? 'Create Your Account'
                : mode === 'verify-email'
                  ? 'Confirm Email'
                  : mode === 'username'
                    ? 'Maximize the Potential of Your Career Journey.'
                    : mode === 'location'
                      ? `Welcome ${firstName.trim() || username.trim() || 'there'}! What's your Location?`
                      : 'Adding your Photo Helps People Recognize You!'}
          </h1>

          {mode !== 'username' && mode !== 'location' && mode !== 'photo' && (
            <p className="mt-2 text-[12.5px] text-[#4B5563]">
              {mode === 'login' ? (
                <>
                  Don&apos;t have any account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('signup')}
                    className="font-semibold text-[#C98E00] hover:text-[#A67500] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-sm cursor-pointer"
                  >
                    Sign up here
                  </button>
                </>
              ) : mode === 'signup' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('login')}
                    className="font-semibold text-[#C98E00] hover:text-[#A67500] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-sm cursor-pointer"
                  >
                    Login here
                  </button>
                </>
              ) : (
                'Please enter the 5 digit verification code'
              )}
            </p>
          )}

          {/* Signature short yellow accent bar */}
          <div
            aria-hidden="true"
            className="mx-auto mt-3.5 h-[2px] w-6 rounded-full bg-[#F7CE2E]"
          />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'verify-email' ? (
            <div className="py-2">
              <div
                role="group"
                aria-label="5 digit verification code"
                className="grid grid-cols-5 gap-2.5 sm:gap-3"
              >
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpInputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    aria-label={`Verification digit ${index + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={(e) => handleOtpPaste(index, e)}
                    className="h-14 w-full rounded-[10px] border border-[#E5E7EB] bg-white text-center text-[20px] font-bold tabular-nums text-[#111827] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
                  />
                ))}
              </div>
            </div>
          ) : mode === 'username' ? (
            <div>
              <label
                htmlFor="username"
                className="block text-[12px] font-medium text-[#374151] mb-1.5"
              >
                Username
              </label>
              <input
                ref={usernameInputRef}
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Johndoe_95"
                className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
              />
            </div>
          ) : mode === 'location' ? (
            <div>
              <label
                htmlFor="location"
                className="block text-[12px] font-medium text-[#374151] mb-1.5"
              >
                Location*
              </label>
              <input
                ref={locationInputRef}
                id="location"
                name="location"
                type="text"
                autoComplete="address-level1"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="California, USA"
                className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
              />
            </div>
          ) : mode === 'photo' ? (
            <div className="space-y-4">
              <p className="text-[12px] font-medium text-[#374151]">Profile image</p>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  aria-label="Choose profile image"
                  className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E7EB] bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] text-[#6B7280] transition-colors hover:border-[#F7CE2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] cursor-pointer"
                >
                  {photoPreviewUrl ? (
                    <img
                      src={photoPreviewUrl}
                      alt="Profile preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-[#4B5563]" strokeWidth={1.6} />
                  )}
                </button>

                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-[#111827]">
                    {`${firstName.trim()} ${lastName.trim()}`.trim() ||
                      username.trim() ||
                      'Your Name'}
                  </p>
                  <p className="truncate text-[12.5px] text-[#6B7280]">
                    {location.trim() || 'California, USA'}
                  </p>
                </div>
              </div>

              <ul className="list-disc pl-4 space-y-1 text-[12px] text-[#4B5563]">
                <li>Supported file: Jpeg or Png</li>
                <li>Size must be below 1MB</li>
              </ul>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoChange}
                className="sr-only"
                aria-label="Upload profile photo"
              />
            </div>
          ) : (
            <>
              {mode === 'signup' && (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="first-name"
                      className="block text-[12px] font-medium text-[#374151] mb-1.5"
                    >
                      First name
                    </label>
                    <input
                      id="first-name"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="John"
                      className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="last-name"
                      className="block text-[12px] font-medium text-[#374151] mb-1.5"
                    >
                      Last name
                    </label>
                    <input
                      id="last-name"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Doe"
                      className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-[12px] font-medium text-[#374151] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Your.email@provider.com"
                  className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[12px] font-medium text-[#374151] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="••••••••••••••••"
                    className="h-11 w-full rounded-[8px] border border-[#E5E7EB] bg-white pl-3.5 pr-11 text-[13px] text-[#111827] placeholder:text-[#6B7280] placeholder:tracking-[0.12em] transition-colors duration-150 focus:border-[#F7CE2E] focus:outline-none focus:ring-2 focus:ring-[#F7CE2E]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-[16px] w-[16px]" strokeWidth={1.85} />
                    ) : (
                      <Eye className="h-[16px] w-[16px]" strokeWidth={1.85} />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div className="pt-0.5">
                  <label className="inline-flex items-center gap-2.5 text-[12.5px] text-[#374151] cursor-pointer select-none">
                    <input
                      id="agree-terms"
                      name="agreedToTerms"
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => {
                        setAgreedToTerms(e.target.checked);
                        if (error) setError(null);
                      }}
                      className="h-4 w-4 rounded-[4px] border border-[#D1D5DB] accent-[#F7CE2E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E]"
                    />
                    <span>
                      I agree the{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setActiveLegalDoc('terms');
                        }}
                        className="font-medium text-[#111827] underline decoration-[#F7CE2E] underline-offset-2 hover:text-[#C98E00] transition-colors cursor-pointer"
                      >
                        Terms &amp; Conditions
                      </button>
                    </span>
                  </label>
                </div>
              )}
            </>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[12px] font-medium text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submittedNotice && !error && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-[8px] border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-[12px] font-medium text-[#15803D]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{submittedNotice}</span>
            </div>
          )}

          {mode === 'photo' ? (
            <div className="space-y-2.5 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-full bg-[#F7CE2E] px-6 text-[13.5px] font-semibold text-[#111827] shadow-[0_8px_20px_-4px_rgba(247,206,46,0.48)] transition-all duration-150 hover:bg-[#EBC01A] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C98E00] focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
              >
                {photoPreviewUrl
                  ? isSubmitting
                    ? 'Saving...'
                    : 'Continue'
                  : 'Select Photo'}
              </button>

              {photoPreviewUrl ? (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="h-11 w-full rounded-full border border-[#E5E7EB] bg-white px-6 text-[13px] font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#F9FAFB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] cursor-pointer whitespace-nowrap"
                >
                  Change Photo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    const displayName =
                      `${firstName.trim()} ${lastName.trim()}`.trim() ||
                      username.trim() ||
                      'there';
                    setSubmittedNotice(
                      `Welcome to Pitchers, ${displayName}! Your profile setup is complete.`
                    );
                  }}
                  className="h-11 w-full rounded-full border border-[#E5E7EB] bg-white px-6 text-[13px] font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#F9FAFB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] cursor-pointer whitespace-nowrap"
                >
                  Skip
                </button>
              )}
            </div>
          ) : mode === 'verify-email' || mode === 'username' || mode === 'location' ? (
            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setSubmittedNotice(null);
                  setMode(
                    mode === 'location'
                      ? 'username'
                      : mode === 'username'
                        ? 'verify-email'
                        : 'signup'
                  );
                }}
                className="h-11 px-4 text-[13px] font-semibold text-[#111827] hover:text-[#4B5563] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-full whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 flex-1 rounded-full bg-[#F7CE2E] px-6 text-[13.5px] font-semibold text-[#111827] shadow-[0_8px_20px_-4px_rgba(247,206,46,0.48)] transition-all duration-150 hover:bg-[#EBC01A] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C98E00] focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
              >
                {mode === 'verify-email'
                  ? isSubmitting
                    ? 'Verifying...'
                    : 'Verify'
                  : isSubmitting
                    ? 'Saving...'
                    : 'Next'}
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-full bg-[#F7CE2E] px-6 text-[13.5px] font-semibold text-[#111827] shadow-[0_8px_20px_-4px_rgba(247,206,46,0.48)] transition-all duration-150 hover:bg-[#EBC01A] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C98E00] focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
              >
                {isSubmitting
                  ? mode === 'login'
                    ? 'Logging in...'
                    : 'Sending verification...'
                  : mode === 'login'
                    ? 'Login'
                    : 'Verify Email'}
              </button>
            </div>
          )}
        </form>
        </section>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 flex w-full flex-col items-center justify-between gap-3 px-6 py-5 text-[12px] text-[#6B7280] sm:flex-row sm:px-10 sm:py-6">
        <p className="whitespace-nowrap">© 2026 Pitchers</p>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveLegalDoc('privacy')}
            className="hover:text-[#111827] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveLegalDoc('terms')}
            className="hover:text-[#111827] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
        </div>
      </footer>

      {/* Legal Info Modal */}
      {activeLegalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 px-4 backdrop-blur-[2px]"
          onClick={() => setActiveLegalDoc(null)}
        >
          <div
            className="w-full max-w-[460px] rounded-[20px] bg-white p-6 sm:p-8 shadow-[0_24px_64px_-12px_rgba(17,24,39,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2
                id="legal-modal-title"
                className="text-[18px] font-bold text-[#111827]"
              >
                {activeLegalDoc === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7CE2E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-[13px] leading-relaxed text-[#4B5563]">
              {activeLegalDoc === 'privacy' ? (
                <>
                  <p>
                    Pitchers respects your privacy and protects the personal information you
                    provide when signing in or creating an account.
                  </p>
                  <p>
                    We only collect essential account credentials and session details needed to
                    authenticate you securely and maintain your workspace experience.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    By accessing or using Pitchers, you agree to keep your login credentials
                    confidential and use the platform in accordance with applicable guidelines.
                  </p>
                  <p>
                    Account access is provided for authorized users, and continued use constitutes
                    acceptance of these standard service terms.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="rounded-full bg-[#F7CE2E] px-5 py-2 text-[12.5px] font-semibold text-[#111827] shadow-[0_6px_16px_-4px_rgba(247,206,46,0.45)] transition-all duration-150 hover:bg-[#EBC01A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C98E00] cursor-pointer whitespace-nowrap"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
