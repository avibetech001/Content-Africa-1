import React, { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

const ALLOWED_COUNTRIES = [
  "Nigeria", "Kenya", "South Africa", "Ghana", "Botswana", "Uganda", "Algeria", "Morocco"
].sort();

type AuthStep = 'choose' | 'signup' | 'login' | 'check-email' | 'activating' | 'activated';

export const AuthPage: React.FC = () => {
  const { setView, setUserRole, setIsDark, authMode } = useContext(ThemeContext);
  const [step, setStep] = useState<AuthStep>(authMode === 'signup' ? 'signup' : authMode === 'login' ? 'login' : 'choose');
  const [role, setRole] = useState<'creator' | 'brand'>('creator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [showGoogleCountry, setShowGoogleCountry] = useState(false);
  const [pendingGoogleCredential, setPendingGoogleCredential] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const activateToken = urlParams.get('activate');
    const loginToken = urlParams.get('login_token');
    
    if (activateToken) {
      setStep('activating');
      handleActivation(activateToken);
    } else if (loginToken) {
      setStep('activating');
      handleLoginToken(loginToken);
    }
  }, []);

  // Handle Google OAuth callback from redirect mode
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const googleCredential = urlParams.get('credential');
    const googleError = urlParams.get('google_error');
    
    if (googleError) {
      setError('Google sign-in failed. Please try again.');
      window.history.replaceState({}, '', '/');
    } else if (googleCredential) {
      // Clean URL and store credential for country selection (new user flow)
      window.history.replaceState({}, '', '/');
      // This credential is for a NEW user who needs to select their country
      // Store it and show the country selection modal
      setPendingGoogleCredential(googleCredential);
      setShowGoogleCountry(true);
      setStep('signup'); // Show signup UI context
    }
  }, []);

  // Initialize Google Sign In with redirect mode for better reliability
  useEffect(() => {
    const initAndRenderGoogle = () => {
      if (!(window as any).google) return;
      
      const google = (window as any).google;
      const clientId = process.env.GOOGLE_CLIENT_ID || '616064802232-8hmef4ckpk7d91pe28cc9dvl3qf5rvnd.apps.googleusercontent.com';
      
      // Use redirect mode for more reliable authentication flow
      // This avoids popup blockers and cross-origin issues
      google.accounts.id.initialize({
        client_id: clientId,
        ux_mode: 'redirect',
        login_uri: `${window.location.origin}/api/auth/google-callback`,
      });

      // Small delay to ensure DOM elements exist after step change
      setTimeout(() => {
        const signupButton = document.getElementById('google-signin-button-signup');
        const loginButton = document.getElementById('google-signin-button-login');
        
        if (signupButton && signupButton.childNodes.length === 0) {
          google.accounts.id.renderButton(signupButton, {
            theme: 'outline',
            size: 'large',
            width: 320,
            text: 'continue_with',
          });
        }
        
        if (loginButton && loginButton.childNodes.length === 0) {
          google.accounts.id.renderButton(loginButton, {
            theme: 'outline',
            size: 'large',
            width: 320,
            text: 'signin_with',
          });
        }
      }, 100);
    };

    // Load Google script if not already loaded
    if (!(window as any).google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initAndRenderGoogle;
      document.head.appendChild(script);
    } else {
      // Script already loaded - still need to initialize and render
      initAndRenderGoogle();
    }
  }, [step]);

  const handleActivation = async (token: string) => {
    try {
      const res = await fetch('/api/auth/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
        credentials: 'include'
      });
      
      const data = await res.json();
      
      if (res.ok) {
        window.history.replaceState({}, '', '/');
        setStep('activated');
        setNeedsOnboarding(!data.profile?.onboarded);
        if (data.profile?.role === 'brand') {
          setIsDark?.(false);
        } else {
          setIsDark?.(true);
        }
        setTimeout(() => {
          sessionStorage.setItem('just_authenticated', 'true');
          window.location.reload();
        }, 2000);
      } else {
        setError(data.message || 'Failed to activate account');
        setStep('choose');
        window.history.replaceState({}, '', '/');
      }
    } catch (err) {
      setError('Failed to activate account. Please try again.');
      setStep('choose');
      window.history.replaceState({}, '', '/');
    }
  };

  const handleLoginToken = async (token: string) => {
    try {
      const res = await fetch('/api/auth/verify-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
        credentials: 'include'
      });
      
      const data = await res.json();
      
      if (res.ok) {
        window.history.replaceState({}, '', '/');
        setStep('activated');
        setNeedsOnboarding(!data.profile?.onboarded);
        if (data.profile?.role === 'brand') {
          setIsDark?.(false);
        } else {
          setIsDark?.(true);
        }
        setTimeout(() => {
          sessionStorage.setItem('just_authenticated', 'true');
          window.location.reload();
        }, 2000);
      } else {
        setError(data.message || 'Invalid or expired login link');
        setStep('login');
        window.history.replaceState({}, '', '/');
      }
    } catch (err) {
      setError('Failed to verify login. Please try again.');
      setStep('login');
      window.history.replaceState({}, '', '/');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !fullName || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName, country, role }),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Registration failed');
        setLoading(false);
        return;
      }

      // Account created and auto-logged in - redirect to dashboard/onboarding
      if (data.profile?.role === 'brand') {
        setIsDark?.(false);
      } else {
        setIsDark?.(true);
      }
      sessionStorage.setItem('just_authenticated', 'true');
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please enter your email and password');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.requiresActivation) {
          setMessage(data.message);
          setStep('check-email');
        } else {
          setError(data.message || 'Login failed');
        }
        setLoading(false);
        return;
      }

      // Login successful - reload to update app state
      if (data.profile?.role === 'brand') {
        setIsDark?.(false);
      } else {
        setIsDark?.(true);
      }
      sessionStorage.setItem('just_authenticated', 'true');
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async (credential: string) => {
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, role, country }),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.requiresCountry) {
          setPendingGoogleCredential(credential);
          setShowGoogleCountry(true);
          setLoading(false);
          return;
        }
        setError(data.message || 'Google sign-in failed');
        setLoading(false);
        return;
      }

      if (data.profile?.role === 'brand') {
        setIsDark?.(false);
      } else {
        setIsDark?.(true);
      }
      sessionStorage.setItem('just_authenticated', 'true');
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleGoogleCountrySubmit = async () => {
    if (!pendingGoogleCredential) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: pendingGoogleCredential, role, country }),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Google sign-in failed');
        setLoading(false);
        return;
      }

      if (data.profile?.role === 'brand') {
        setIsDark?.(false);
      } else {
        setIsDark?.(true);
      }
      sessionStorage.setItem('just_authenticated', 'true');
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleResendActivation = async () => {
    if (!email) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/resend-activation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Activation email resent! Check your inbox.');
      } else {
        setError(data.message || 'Failed to resend email');
      }
    } catch (err) {
      setError('Failed to resend email');
    } finally {
      setLoading(false);
    }
  };

  // Google country selection modal for new users
  if (showGoogleCountry) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-black p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-2xl p-8 shadow-xl">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Almost there!</h2>
          <p className="text-slate-500 dark:text-zinc-400 mb-6">
            Please select your country and role to complete your registration.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                I am a...
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRole('creator')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full border-2 text-sm font-medium transition-all ${
                    role === 'creator'
                      ? 'bg-maroon-900 border-maroon-900 text-white'
                      : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">person</span>
                  Creator
                </button>
                <button
                  type="button"
                  onClick={() => setRole('brand')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full border-2 text-sm font-medium transition-all ${
                    role === 'brand'
                      ? 'bg-maroon-900 border-maroon-900 text-white'
                      : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">business</span>
                  Brand
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                Country
              </label>
              <div className="relative">
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:border-maroon-500 focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
                >
                  {ALLOWED_COUNTRIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}

            <button
              onClick={handleGoogleCountrySubmit}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all"
            >
              {loading && <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>}
              Complete Registration
            </button>

            <button
              onClick={() => { setShowGoogleCountry(false); setPendingGoogleCredential(null); }}
              className="w-full text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'activating') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-maroon-500/30 border-t-maroon-500 rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Verifying your account...</h2>
          <p className="text-slate-500 dark:text-zinc-400">Please wait while we activate your account</p>
        </div>
      </div>
    );
  }

  if (step === 'activated') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-black">
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl text-emerald-500">check_circle</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            {needsOnboarding ? 'Welcome to Content Africa!' : 'Account Activated!'}
          </h2>
          <p className="text-slate-500 dark:text-zinc-400">
            {needsOnboarding 
              ? "Let's get your profile set up..." 
              : 'Redirecting you to your dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  if (step === 'check-email') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-black p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-maroon-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl text-maroon-500">mail</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Verify your email</h2>
          <p className="text-slate-500 dark:text-zinc-400 mb-6">
            We've sent a verification link to <span className="font-medium text-slate-900 dark:text-white">{email}</span>. 
            Click the link in the email to activate your account.
          </p>
          
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl mb-6">
            <p className="text-amber-800 dark:text-amber-300 text-sm">
              Can't find the email? Check your spam folder or click below to resend.
            </p>
          </div>

          {message && <p className="text-emerald-500 text-sm mb-4">{message}</p>}
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          
          <button
            onClick={handleResendActivation}
            disabled={loading}
            className="w-full bg-maroon-900 hover:bg-maroon-800 text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all disabled:opacity-50 mb-4"
          >
            {loading ? 'Sending...' : 'Resend Email'}
          </button>
          
          <button
            onClick={() => { setStep('choose'); setError(''); setMessage(''); }}
            className="text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white text-sm font-medium"
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex bg-slate-50 dark:bg-black font-sans transition-colors duration-300">
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-10 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/attached_assets/image_1768552628038.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/30" />
        
        <div className="relative z-10">
          <button 
            onClick={() => setView('landing')}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            <span className="text-xs font-bold uppercase tracking-wider">Home</span>
          </button>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <Logo iconOnly className="size-10" />
            <span className="text-white text-xl font-bold">Content Africa</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
            Amplify your voice<br />
            across the continent.
          </h1>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 md:p-12 lg:p-16 bg-white dark:bg-[#0a0a0a] transition-colors duration-300">
        <button 
          onClick={() => setView('landing')}
          className="absolute top-6 left-6 lg:hidden flex items-center gap-2 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          <span className="text-xs font-bold uppercase tracking-wider">Back</span>
        </button>

        <div className="max-w-md mx-auto w-full">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Logo iconOnly className="size-8" />
            <span className="text-slate-900 dark:text-white text-lg font-bold">Content Africa</span>
          </div>

          {step === 'choose' && (
            <>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-2">
                Get Started
              </h2>
              <p className="text-slate-500 dark:text-zinc-500 mb-8">
                Join Africa's leading creator network
              </p>

              {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

              <div className="space-y-4">
                <button
                  onClick={() => setStep('signup')}
                  className="w-full bg-maroon-900 hover:bg-maroon-800 text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all"
                >
                  Create Account
                </button>
                <button
                  onClick={() => setStep('login')}
                  className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-900 dark:text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all"
                >
                  I Already Have an Account
                </button>
              </div>
            </>
          )}

          {step === 'signup' && (
            <>
              <button
                onClick={() => { setStep('choose'); setError(''); }}
                className="flex items-center gap-1 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white mb-6 text-sm"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                Back
              </button>

              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-2">
                Create Account
              </h2>
              <p className="text-slate-500 dark:text-zinc-500 mb-8">
                Join Africa's leading creator network
              </p>

              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    I am a...
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('creator')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full border-2 text-sm font-medium transition-all ${
                        role === 'creator'
                          ? 'bg-maroon-900 border-maroon-900 text-white'
                          : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">person</span>
                      Creator
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('brand')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full border-2 text-sm font-medium transition-all ${
                        role === 'brand'
                          ? 'bg-maroon-900 border-maroon-900 text-white'
                          : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">business</span>
                      Brand
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amara Okoro"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Country
                  </label>
                  <div className="relative">
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white focus:border-maroon-500 focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
                    >
                      {ALLOWED_COUNTRIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
                      expand_more
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-zinc-600 mt-2">
                    Available in Nigeria, Kenya, South Africa, Ghana, Botswana, Uganda, Algeria, and Morocco
                  </p>
                </div>

                {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all"
                >
                  {loading && <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>}
                  Create Account
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-zinc-800"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-black text-slate-500 dark:text-zinc-500">or</span>
                  </div>
                </div>

                <div id="google-signin-button-signup" className="w-full min-h-[44px] flex items-center justify-center"></div>
              </form>

              <p className="text-center text-sm text-slate-500 dark:text-zinc-500 mt-6">
                Already have an account? <button type="button" onClick={() => { setStep('login'); setPassword(''); setConfirmPassword(''); setError(''); }} className="text-maroon-500 hover:text-maroon-400 font-medium">Log In</button>
              </p>
            </>
          )}

          {step === 'login' && (
            <>
              <button
                onClick={() => { setStep('choose'); setError(''); setPassword(''); }}
                className="flex items-center gap-1 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white mb-6 text-sm"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                Back
              </button>

              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-2">
                Welcome Back
              </h2>
              <p className="text-slate-500 dark:text-zinc-500 mb-8">
                Sign in to your account
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
                  />
                </div>

                {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all"
                >
                  {loading && <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>}
                  Sign In
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-zinc-800"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-black text-slate-500 dark:text-zinc-500">or</span>
                  </div>
                </div>

                <div id="google-signin-button-login" className="w-full min-h-[44px] flex items-center justify-center"></div>
              </form>

              <p className="text-center text-sm text-slate-500 dark:text-zinc-500 mt-6">
                Don't have an account? <button type="button" onClick={() => { setStep('signup'); setPassword(''); setError(''); }} className="text-maroon-500 hover:text-maroon-400 font-medium">Sign Up</button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
