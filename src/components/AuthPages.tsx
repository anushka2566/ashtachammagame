import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { signInWithEmail, signInWithGooglePopup, signUpWithEmail } from '../firebase';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onSwitchMode: (next: 'login' | 'signup') => void;
  onBack?: () => void;
  onSuccess: (message?: string) => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const raw = err instanceof Error ? err.message : String(err);
  const combined = `${code} ${raw}`;

  if (combined.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Domain "${host}" is not authorized in Firebase Auth. Add it in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
  }
  if (
    combined.includes('auth/operation-not-allowed') ||
    combined.includes('auth/admin-restricted-operation') ||
    combined.includes('auth/configuration-not-found')
  ) {
    return 'This sign-in method is not yet enabled in Firebase Console. Go to Authentication -> Sign-in method and enable Email/Password (or use Continue with Google).';
  }
  if (combined.includes('auth/invalid-credential') || combined.includes('auth/wrong-password')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (combined.includes('auth/user-not-found')) {
    return 'No account found with this email. Please sign up first.';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (combined.includes('auth/weak-password')) {
    return 'Password should be at least 6 characters long.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (combined.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  if (combined.includes('auth/cancelled-popup-request')) {
    return 'Popup request was cancelled. Please click Continue with Google once and complete sign-in.';
  }
  if (combined.includes('auth/popup-blocked')) {
    return 'Popup was blocked by the browser. Please allow popups for this site and try again.';
  }
  if (combined.includes('auth/network-request-failed')) {
    return 'Network error while contacting Firebase. Check your connection and try again.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (combined.includes('auth/user-disabled')) {
    return 'This account has been disabled. Please contact support.';
  }
  if (combined.includes('auth/account-exists-with-different-credential')) {
    return 'An account already exists with this email using a different sign-in provider.';
  }
  const detail = code || raw;
  return detail ? `Authentication failed (${detail}). Please try again.` : 'Authentication failed. Please try again.';
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.2 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02A7.2 7.2 0 0 1 4.65 12c0-.7.13-1.39.38-2.02V6.84H1.03A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.2 0 3.04 2.85 1.03 6.84l4 3.14c.98-2.94 3.73-5.13 6.97-5.13Z"
      />
    </svg>
  );
}

export function AuthPage({
  mode,
  onSwitchMode,
  onBack,
  onSuccess,
  onOpenPrivacy,
  onOpenTerms,
}: AuthPageProps) {
  const isSignup = mode === 'signup';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isSignup) {
      if (!displayName.trim()) {
        setErrorMsg('Please enter your player name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await signUpWithEmail(displayName, email, password);
        onSuccess('Account created! Verify your email to sync cloud stats.');
      } else {
        const user = await signInWithEmail(email, password);
        onSuccess(
          user.emailVerified
            ? 'Signed in successfully!'
            : 'Signed in! Verify your email to enable cloud stats sync.',
        );
      }
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleContinue = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      await signInWithGooglePopup();
      onSuccess('Signed in with Google!');
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#160E09] text-[#F7EFE6] flex flex-col admob-banner-safe">
      {/* Android Material 3 Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-[#1F130C]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-100 hover:bg-white/10 transition-colors shrink-0"
              aria-label="Back to game"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <img
              src="/assets/aistudio/astachammalogo_2d75e915.png"
              alt="Ashta Chamma logo"
              className="w-9 h-9 rounded-xl object-cover border border-amber-400/40 shrink-0 shadow-sm"
            />
          )}
          <h1 className="text-base font-extrabold text-[#F7EFE6] truncate">
            {isSignup ? 'Ashta Chamma · Sign Up' : 'Ashta Chamma · Login'}
          </h1>
        </div>

        <span className="text-[11px] font-semibold text-amber-300/80 px-2.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 shrink-0">
          {isSignup ? 'సైన్ అప్' : 'లాగిన్'}
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-5 sm:py-8">
        <div className="w-full max-w-md bg-[#22150E] border border-white/10 rounded-[28px] p-5 sm:p-7 shadow-2xl">
          {/* Official Ashta Chamma Game Logo */}
          <div className="mb-5">
            <div className="w-full overflow-hidden rounded-2xl border border-amber-400/30 bg-[#1B1009] shadow-lg">
              <img
                src="/assets/aistudio/astachammalogo_2d75e915.png"
                alt="Ashta Chamma — Play, Move, Win"
                className="w-full h-36 sm:h-40 object-cover object-center"
              />
            </div>
            <div className="mt-3 text-center">
              <h2 className="text-lg font-extrabold text-[#F7EFE6] leading-tight">
                {isSignup ? 'Create Account to Play' : 'Sign In to Play'}
              </h2>
              <p className="text-xs text-amber-200/70 mt-0.5">
                {isSignup
                  ? 'ఖాతా తెరవండి · Sign up to start playing Ashta Chamma'
                  : 'అష్టా చమ్మా · Login with Google or Email to enter the game'}
              </p>
            </div>
          </div>

          {/* Mode Segmented Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#160D08] rounded-2xl border border-white/10 mb-5">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                onSwitchMode('login');
              }}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                !isSignup
                  ? 'bg-amber-400 text-amber-950 shadow-sm'
                  : 'text-amber-100/70 hover:text-white'
              }`}
            >
              Login (లాగిన్)
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                onSwitchMode('signup');
              }}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                isSignup
                  ? 'bg-amber-400 text-amber-950 shadow-sm'
                  : 'text-amber-100/70 hover:text-white'
              }`}
            >
              Sign Up (సైన్ అప్)
            </button>
          </div>

          {/* Continue with Google Primary Social CTA */}
          <button
            type="button"
            disabled={googleLoading || submitting}
            onClick={handleGoogleContinue}
            className="m3-pressable w-full min-h-[52px] px-4 rounded-2xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-sm flex items-center justify-center gap-3 shadow-md disabled:opacity-60"
          >
            <GoogleLogo />
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-[11px] font-semibold text-amber-200/55">OR WITH EMAIL</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-2xl bg-red-500/15 border border-red-400/35 text-red-200 text-xs leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-amber-200/80 mb-1.5"
                >
                  Player Name
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-amber-200/50 absolute left-3.5 pointer-events-none" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    maxLength={50}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl bg-[#180F0A] border border-white/15 focus:border-amber-400 focus:outline-none text-sm text-white placeholder:text-amber-200/35"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-amber-200/80 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-amber-200/50 absolute left-3.5 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl bg-[#180F0A] border border-white/15 focus:border-amber-400 focus:outline-none text-sm text-white placeholder:text-amber-200/35"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-amber-200/80 mb-1.5"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-amber-200/50 absolute left-3.5 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] pl-10 pr-12 rounded-2xl bg-[#180F0A] border border-white/15 focus:border-amber-400 focus:outline-none text-sm text-white placeholder:text-amber-200/35"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-amber-200/60 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-semibold text-amber-200/80 mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-amber-200/50 absolute left-3.5 pointer-events-none" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl bg-[#180F0A] border border-white/15 focus:border-amber-400 focus:outline-none text-sm text-white placeholder:text-amber-200/35"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="m3-pressable w-full min-h-[52px] mt-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-sm flex items-center justify-center shadow-lg disabled:opacity-60"
            >
              {submitting
                ? isSignup
                  ? 'Creating Account...'
                  : 'Signing In...'
                : isSignup
                  ? 'Create Account (సైన్ అప్)'
                  : 'Sign In (లాగిన్)'}
            </button>
          </form>

          {/* Bottom Legal Links & Mode Switch */}
          <div className="mt-5 pt-4 border-t border-white/10 text-center space-y-2.5">
            <p className="text-xs text-amber-100/75">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  onSwitchMode(isSignup ? 'login' : 'signup');
                }}
                className="text-amber-300 font-bold hover:underline"
              >
                {isSignup ? 'Login here' : 'Sign up here'}
              </button>
            </p>

            <p className="text-[11px] text-amber-200/60">
              By continuing, you agree to our{' '}
              <button
                type="button"
                onClick={onOpenTerms}
                className="text-amber-300 underline hover:text-amber-200"
              >
                Terms &amp; Conditions
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-amber-300 underline hover:text-amber-200"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
