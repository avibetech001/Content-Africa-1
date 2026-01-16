import React, { useState, useContext } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

export const AdminLoginPage: React.FC = () => {
  const { setView, setUserRole, setUserName, setUserAvatar, setProfileExt } = useContext(ThemeContext);
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [signupData, setSignupData] = useState({
    adminCode: '',
    fullName: ''
  });

  const handleOAuthLogin = () => {
    window.location.href = '/api/login?admin=true';
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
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
        setError(data.message || 'Authentication failed');
        setLoading(false);
        return;
      }

      // Check if user is admin
      if (data.user?.role !== 'admin') {
        setError('This account does not have admin privileges');
        setLoading(false);
        return;
      }

      sessionStorage.setItem('just_authenticated', 'true');
      window.location.reload();
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const verifyResponse = await fetch('/api/verify-admin-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: signupData.adminCode })
      });
      
      const verifyData = await verifyResponse.json();
      
      if (!verifyData.valid) {
        setError('Invalid admin code. Please check and try again.');
        setLoading(false);
        return;
      }
      
      sessionStorage.setItem('pending_admin_code', signupData.adminCode);
      sessionStorage.setItem('pending_admin_name', signupData.fullName);
      
      window.location.href = '/api/login?admin=true';
      
    } catch (err) {
      setError('Failed to verify admin code. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-black p-4 md:p-6 lg:p-8 font-sans transition-colors duration-500">
      <div className="absolute top-0 left-0 w-full p-6 md:p-10 flex justify-between items-center z-50">
        <button 
          onClick={() => setView('landing')}
          className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.3em] transition-colors text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span className="hidden sm:inline">Back to Home</span>
        </button>
      </div>

      <div className="backdrop-blur-[120px] rounded-[3rem] shadow-soft-elevation dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] w-full max-w-[1200px] min-h-[700px] flex overflow-hidden border bg-white/80 dark:bg-zinc-950/80 border-slate-200 dark:border-white/5 relative transition-all duration-500">
        <div className="hidden md:flex w-1/2 relative flex-col justify-end p-14 bg-slate-100 dark:bg-[#111] overflow-hidden text-left">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 grayscale-[0.5] dark:grayscale-0" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1557426272-fc759fdf7a8d?auto=format&fit=crop&q=80&w=1200')" }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
          <div className="relative z-10 text-white">
            <div className="mb-10">
              <div 
                className="flex items-center gap-4 mb-10 cursor-pointer group w-fit"
                onClick={() => setView('landing')}
              >
                <Logo iconOnly className="size-12" />
                <h2 className="text-3xl font-bold tracking-tight text-white">Content Africa</h2>
              </div>
              <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6 tracking-tighter text-white">
                Admin <br /> Portal
              </h1>
              <p className="text-lg text-white/70 max-w-md leading-relaxed">
                Manage the platform, moderate content, and oversee all operations from one central dashboard.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 max-w-sm">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Admin Features</p>
              <div className="flex flex-col gap-2 text-sm text-white/80">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-maroon-500 text-sm">shield</span>
                  <span>User & Role Management</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-maroon-500 text-sm">campaign</span>
                  <span>Campaign Oversight</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-maroon-500 text-sm">analytics</span>
                  <span>Platform Analytics</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 p-10 lg:p-16 flex flex-col justify-center relative transition-colors duration-500 bg-white dark:bg-[#060606]">
          <div className="mb-8 text-center">
            <div className="md:hidden flex justify-center mb-8">
              <Logo className="size-16" />
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-maroon-900/10 dark:bg-maroon-900/20 border border-maroon-900/20 mb-6">
              <span className="material-symbols-outlined text-maroon-700 dark:text-maroon-500 text-sm">admin_panel_settings</span>
              <span className="text-xs font-bold text-maroon-700 dark:text-maroon-500 uppercase tracking-wider">Admin Access</span>
            </div>
            <h2 className="text-3xl font-black mb-4 tracking-tight text-slate-900 dark:text-white">
              {activeTab === 'login' ? 'Admin Sign In' : 'Create Admin Account'}
            </h2>
            <p className="text-sm font-medium text-slate-500 dark:text-zinc-500 max-w-sm mx-auto">
              {activeTab === 'login' 
                ? 'Sign in with your account to access the admin dashboard.' 
                : 'Enter your admin code to create an administrator account.'}
            </p>
          </div>

          <div className="flex gap-2 mb-8 max-w-sm mx-auto w-full bg-slate-100 dark:bg-zinc-900 rounded-full p-1">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-3 px-4 rounded-full text-sm font-bold transition-all ${
                activeTab === 'login'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-md'
                  : 'text-slate-500 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-3 px-4 rounded-full text-sm font-bold transition-all ${
                activeTab === 'signup'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-md'
                  : 'text-slate-500 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300'
              }`}
            >
              Create Account
            </button>
          </div>

          {activeTab === 'login' ? (
            <form onSubmit={handleEmailLogin} className="flex flex-col gap-5 max-w-sm mx-auto w-full">
              {error && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-maroon-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-maroon-500 transition-all"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-maroon-900 hover:bg-maroon-800 disabled:bg-maroon-900/50 text-white font-bold rounded-full py-4 px-6 text-sm transition-all transform active:scale-[0.98] shadow-lg mt-2"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">login</span>
                    Sign In
                  </>
                )}
              </button>

              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-4 bg-white dark:bg-[#060606] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-widest">or</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4">
                <button 
                  type="button"
                  onClick={handleOAuthLogin}
                  className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 hover:border-slate-300 hover:shadow-lg rounded-xl transition-all transform active:scale-95"
                  title="Continue with Google"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </button>

                <button 
                  type="button"
                  onClick={handleOAuthLogin}
                  className="w-12 h-12 flex items-center justify-center bg-[#24292e] hover:bg-[#2f363d] hover:shadow-lg rounded-xl transition-all transform active:scale-95"
                  title="Continue with GitHub"
                >
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </button>
              </div>

              <p className="text-center text-xs text-slate-400 dark:text-zinc-600 mt-2">
                Need an admin account? Switch to Create Account tab.
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="flex flex-col gap-4 max-w-sm mx-auto w-full">
              {error && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Admin Secret Code
                </label>
                <input
                  type="password"
                  value={signupData.adminCode}
                  onChange={(e) => setSignupData({ ...signupData, adminCode: e.target.value })}
                  placeholder="Enter admin code"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-maroon-500 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={signupData.fullName}
                  onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                  placeholder="Your name"
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-maroon-500 transition-all"
                />
              </div>
              
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-maroon-900 hover:bg-maroon-800 disabled:bg-maroon-900/50 text-white font-bold rounded-full py-4 px-6 text-sm transition-all transform active:scale-[0.98] shadow-lg mt-4"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                    Verifying...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">person_add</span>
                    Create Admin Account
                  </>
                )}
              </button>
              
              <p className="text-center text-xs text-slate-400 dark:text-zinc-600 mt-2">
                After verification, you'll be redirected to complete authentication.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
