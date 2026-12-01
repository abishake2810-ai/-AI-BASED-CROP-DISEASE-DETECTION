import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  User,
} from 'lucide-react';
import type { AppPage, AuthResponse, FarmerUser } from '../types';
import { SafeImage } from './SafeImage';

interface LoginPageProps {
  currentUser: FarmerUser | null;
  onAuthSuccess: (auth: AuthResponse) => void;
  onLogout: () => void;
  onNavigate: (page: AppPage) => void;
}

export function LoginPage({
  currentUser,
  onAuthSuccess,
  onLogout,
  onNavigate,
}: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [farmLocation, setFarmLocation] = useState('Nashik, India');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? {
              name: name.trim(),
              email: trimmedEmail,
              farmLocation: farmLocation.trim() || 'Nashik, India',
              password,
            }
          : {
              email: trimmedEmail,
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = (await res.json()) as Partial<AuthResponse> & { error?: string };
      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Authentication failed. Please verify your details.');
        return;
      }

      onAuthSuccess({ token: data.token, user: data.user });
      onNavigate('dashboard');
    } catch {
      setError('Network error while connecting to authentication service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Agricultural Context Column */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#DCE6D5] min-h-[340px] lg:min-h-[540px] flex flex-col justify-end">
          <SafeImage
            src="/src/assets/images/hero_crop_field_1796100030706.jpg"
            alt="Sunlit green crop rows across farmland"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D2114]/92 via-[#0D2114]/60 to-[#0D2114]/25"
          />
          <div className="relative z-10 p-7 sm:p-9 text-white space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#FEF08A]">
                Detect Early, Protect Crops, Save Agriculture.
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
                AgroGuard Farmer Portal
              </h1>
              <p className="text-sm text-[#E2F1E6] leading-relaxed max-w-md">
                Sign in to manage your registered crop plots, track leaf disease scans, and review early outbreak warnings across every field block.
              </p>
            </div>

            <div className="pt-4 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-mono text-[#FEF08A] font-semibold">01.</div>
                <div className="font-semibold mt-0.5">AI Leaf Diagnostics</div>
              </div>
              <div>
                <div className="font-mono text-[#FEF08A] font-semibold">02.</div>
                <div className="font-semibold mt-0.5">Weather Risk Alerts</div>
              </div>
              <div>
                <div className="font-mono text-[#FEF08A] font-semibold">03.</div>
                <div className="font-semibold mt-0.5">Field Plot History</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card Column */}
        <div className="lg:col-span-6 bg-white border border-[#DCE6D5] rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          {currentUser ? (
            <div className="space-y-6">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F2F7EE] border border-[#DCE6D5]">
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14261A]">
                    Signed in as {currentUser.name}
                  </h2>
                  <p className="text-sm text-[#35523D] mt-1">
                    {currentUser.email} · {currentUser.farmLocation}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Go to Farmer Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE6D5] hover:bg-[#FEF2F2] hover:border-[#FECACA] text-sm font-semibold text-[#35523D] hover:text-[#991B1B] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Segmented Switcher */}
              <div className="flex items-center gap-1 p-1 bg-[#F2F7EE] border border-[#DCE6D5] rounded-lg">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#14261A] border border-[#DCE6D5]'
                      : 'text-[#46604E] hover:text-[#14261A]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#14261A] border border-[#DCE6D5]'
                      : 'text-[#46604E] hover:text-[#14261A]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#14261A]">
                  {mode === 'login' ? 'Sign In to Your Farm Account' : 'Register Farmer Account'}
                </h2>
                <p className="text-xs text-[#46604E] mt-1">
                  {mode === 'login'
                    ? 'Access your crop disease scans, alerts, and plot records.'
                    : 'Set up your farmer profile to save scans and field plots securely.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-xs font-semibold text-[#35523D] mb-1.5"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User
                          className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Rajesh Patil"
                          required
                          autoComplete="name"
                          className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-location"
                        className="block text-xs font-semibold text-[#35523D] mb-1.5"
                      >
                        Farm Location
                      </label>
                      <div className="relative">
                        <MapPin
                          className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="auth-location"
                          type="text"
                          value={farmLocation}
                          onChange={(e) => setFarmLocation(e.target.value)}
                          placeholder="e.g. Nashik, India"
                          className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[#35523D] mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      required
                      autoComplete="email"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[#35523D] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-[#46604E] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'
                      }
                      required
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      className="w-full pl-9 pr-11 py-2.5 text-sm bg-[#FAFDF7] border border-[#DCE6D5] rounded-lg text-[#14261A] focus:outline-none focus:border-[#15803D]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#46604E] hover:text-[#14261A] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{mode === 'login' ? 'Signing In...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Sign In' : 'Create Farmer Account'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-4 border-t border-[#E6EEE0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#46604E]">
                <span>
                  {mode === 'login' ? 'New to AgroGuard?' : 'Already registered?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                    className="font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    {mode === 'login' ? 'Create an account' : 'Sign in instead'}
                  </button>
                </span>

                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="font-medium text-[#35523D] hover:text-[#14261A] hover:underline cursor-pointer"
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
