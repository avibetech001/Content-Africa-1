import React, { useContext, useState } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

const AFRICAN_COUNTRIES = [
  "Nigeria", "South Africa", "Kenya", "Ghana", "Egypt", "Morocco", "Ethiopia", 
  "Tanzania", "Uganda", "Algeria", "Sudan", "Cameroon", "Ivory Coast", "Angola",
  "Senegal", "Tunisia", "Zimbabwe", "Rwanda", "Zambia", "Mozambique", "Botswana",
  "Namibia", "Mauritius", "Malawi", "Mali", "Burkina Faso", "Chad", "Guinea",
  "Benin", "Togo", "Sierra Leone", "Libya", "Congo", "Liberia", "Mauritania"
].sort();

export const AuthPage: React.FC = () => {
  const { setView } = useContext(ThemeContext);
  const [isSignUp, setIsSignUp] = useState(true);
  const [role, setRole] = useState<'creator' | 'brand'>('creator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOAuthLogin = () => {
    window.location.href = '/api/login';
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
      const body = isSignUp 
        ? { email, password, fullName, country, role }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Authentication failed');
        setLoading(false);
        return;
      }

      if (isSignUp) {
        sessionStorage.setItem('onboarding_role', role);
      }
      sessionStorage.setItem('just_authenticated', 'true');
      
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 dark:bg-black font-sans transition-colors duration-300">
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-10 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=1200')" }}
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

          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-2">
            Join our network
          </h2>
          <p className="text-slate-500 dark:text-zinc-500 mb-8">
            {isSignUp ? 'Create a profile to get started.' : 'Welcome back! Sign in to continue.'}
          </p>

          <div className="flex mb-8 bg-slate-100 dark:bg-zinc-900 rounded-full p-1">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-3 px-6 rounded-full text-sm font-bold uppercase tracking-wider transition-all ${
                !isSignUp 
                  ? 'bg-maroon-900 text-white' 
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-3 px-6 rounded-full text-sm font-bold uppercase tracking-wider transition-all ${
                isSignUp 
                  ? 'bg-maroon-900 text-white' 
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-5">
            {isSignUp && (
              <>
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
                          : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:border-slate-400 dark:hover:border-zinc-500'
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
                          : 'border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:border-slate-400 dark:hover:border-zinc-500'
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
              </>
            )}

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

            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                  Base Country
                </label>
                <div className="relative">
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white focus:border-maroon-500 focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
                  >
                    {AFRICAN_COUNTRIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-500 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:border-maroon-500 focus:outline-none transition-colors text-sm"
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center font-medium">{error}</p>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-full py-4 px-6 text-sm uppercase tracking-wider transition-all active:scale-[0.98]"
            >
              {loading && (
                <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>
              )}
              {isSignUp ? 'Sign Up' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-zinc-500 mt-6">
            {isSignUp ? (
              <>Already have an account? <button type="button" onClick={() => setIsSignUp(false)} className="text-maroon-500 hover:text-maroon-400 font-medium">Log In</button></>
            ) : (
              <>Don't have an account? <button type="button" onClick={() => setIsSignUp(true)} className="text-maroon-500 hover:text-maroon-400 font-medium">Sign Up</button></>
            )}
          </p>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-4 bg-white dark:bg-[#0a0a0a] text-slate-500 dark:text-zinc-600 uppercase tracking-widest">or</span>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleOAuthLogin}
            className="w-full flex items-center justify-center gap-3 bg-slate-100 hover:bg-slate-200 dark:bg-white dark:hover:bg-zinc-100 text-slate-900 dark:text-black font-bold rounded-full py-4 px-6 text-sm transition-all active:scale-[0.98]"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
};
