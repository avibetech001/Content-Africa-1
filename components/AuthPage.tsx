
import React, { useState, useContext, useEffect } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';
import { dbService } from '../services/dbService';

type UserRole = 'creator' | 'brand';

const AFRICAN_COUNTRIES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros", "Congo (Congo-Brazzaville)", "Congo (Democratic Republic)", "Djibouti", "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Ivory Coast", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "Sao Tome and Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe"
];

const TEST_LOGINS = [
  { role: 'Creator', email: 'creator@test.com' },
  { role: 'Brand', email: 'brand@test.com' },
  { role: 'Admin', email: 'admin@test.com' }
];

export const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('creator');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Nigeria');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingMsg, setLoadingMsg] = useState('Loading...');
  
  const { setView, setUserName, setUserAvatar, setProfileExt, setUserRole } = useContext(ThemeContext);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setLoadingMsg(isLogin ? 'Logging in...' : 'Creating account...');

    // Email Normalization
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (isLogin) {
        const existingUser = await dbService.getProfile(normalizedEmail);
        if (existingUser) {
          localStorage.setItem('ca_session_token', `mock_jwt_${Math.random().toString(36).substr(2)}`);
          localStorage.setItem('ca_session_email', normalizedEmail);
          
          setUserName(existingUser.full_name.split(' ')[0]);
          setUserAvatar(existingUser.avatar_url);
          setUserRole(existingUser.role);
          setProfileExt(existingUser.extended_data);
          
          if (existingUser.role === 'admin') {
            setView('admin');
          } else if (!existingUser.onboarded && existingUser.role === 'creator') {
            setView('onboarding');
          } else {
            setView('dashboard');
          }
        } else {
          setError('User not found. Please sign up.');
        }
      } else {
        setLoadingMsg('Saving profile...');
        const newUser = {
          full_name: name,
          email: normalizedEmail,
          location: location,
          role: role,
          avatar_url: `https://picsum.photos/seed/${normalizedEmail}/200`,
          onboarded: false,
          extended_data: { stats: { totalReach: "0", engagement: "0%" }, platforms: {} }
        };
        
        await dbService.upsertProfile(normalizedEmail, newUser);
        
        localStorage.setItem('ca_session_token', `mock_jwt_${Math.random().toString(36).substr(2)}`);
        localStorage.setItem('ca_session_email', normalizedEmail);
        
        setUserName(name.split(' ')[0]);
        setUserAvatar(newUser.avatar_url);
        setUserRole(role);
        
        if (role === 'creator') {
          setView('onboarding');
        } else {
          setView('dashboard');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillTestLogin = (testEmail: string) => {
    setEmail(testEmail);
    setPassword('password123');
    setIsLogin(true);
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

      <div className="backdrop-blur-[120px] rounded-[3rem] shadow-soft-elevation dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] w-full max-w-[1200px] min-h-[750px] flex overflow-hidden border bg-white/80 dark:bg-zinc-950/80 border-slate-200 dark:border-white/5 relative transition-all duration-500">
        <div className="hidden md:flex w-1/2 relative flex-col justify-end p-14 bg-slate-100 dark:bg-[#111] overflow-hidden text-left">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 grayscale-[0.5] dark:grayscale-0" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&q=80&w=1200')" }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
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
                Amplify your voice <br /> across the continent.
              </h1>
            </div>

            {/* Test Logins Quick Fill */}
            <div className="p-6 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 max-w-sm">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Test Logins</p>
              <div className="flex flex-col gap-2">
                {TEST_LOGINS.map(test => (
                  <button 
                    key={test.email}
                    onClick={() => fillTestLogin(test.email)}
                    className="flex items-center justify-between px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all text-xs font-bold"
                  >
                    <span className="text-zinc-400">{test.role}</span>
                    <span className="text-white">{test.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 p-10 lg:p-16 flex flex-col justify-center relative transition-colors duration-500 bg-white dark:bg-[#060606]">
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-4xl font-black mb-3 tracking-tight text-slate-900 dark:text-white">
              {isLogin ? 'Welcome back' : 'Join our network'}
            </h2>
            <p className="text-base font-medium text-slate-500 dark:text-zinc-500">
              {isLogin ? 'Log in to your account.' : 'Create a profile to get started.'}
            </p>
          </div>
          
          {error && <div className="mb-6 p-4 bg-red-900/10 border border-red-900/30 text-red-600 dark:text-red-500 text-xs font-bold rounded-xl">{error}</div>}

          <div className="flex flex-col gap-6 mb-8">
            <div className="p-1 rounded-full inline-flex w-full relative border shadow-inner transition-all bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5">
              <button 
                type="button"
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-3 px-8 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 ${isLogin ? 'bg-maroon-900 text-white shadow-xl' : 'text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'}`}
              >
                Log In
              </button>
              <button 
                type="button"
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-3 px-8 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 ${!isLogin ? 'bg-maroon-900 text-white shadow-xl' : 'text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'}`}
              >
                Sign Up
              </button>
            </div>

            {!isLogin && (
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-center md:text-left text-slate-400 dark:text-zinc-600">
                  I am a...
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('creator')}
                    className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl border transition-all text-xs font-bold tracking-tight ${role === 'creator' ? 'bg-maroon-900/10 border-maroon-900 text-maroon-900 dark:text-white' : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-500 dark:text-zinc-500 hover:border-maroon-900/30'}`}
                  >
                    <span className="material-symbols-outlined text-lg">person</span>
                    Creator
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('brand')}
                    className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl border transition-all text-xs font-bold tracking-tight ${role === 'brand' ? 'bg-maroon-900/10 border-maroon-900 text-maroon-900 dark:text-white' : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-500 dark:text-zinc-500 hover:border-maroon-900/30'}`}
                  >
                    <span className="material-symbols-outlined text-lg">business</span>
                    Brand
                  </button>
                </div>
              </div>
            )}
          </div>

          <form className="flex flex-col gap-5 overflow-y-auto pr-2 scrollbar-hide max-h-[450px]" onSubmit={handleAuth}>
            {!isLogin && (
              <label className="flex flex-col gap-2 text-left">
                <span className="text-[10px] font-black uppercase tracking-widest ml-5 text-slate-400 dark:text-zinc-500">Full Name</span>
                <input 
                  className="w-full border text-sm rounded-full block px-6 py-4 transition-all outline-none focus:ring-2 focus:ring-maroon-900/30 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" 
                  placeholder="Amara Okoro" 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}
            
            <label className="flex flex-col gap-2 text-left">
              <span className="text-[10px] font-black uppercase tracking-widest ml-5 text-slate-400 dark:text-zinc-500">Email Address</span>
              <input 
                className="w-full border text-sm rounded-full block px-6 py-4 transition-all outline-none focus:ring-2 focus:ring-maroon-900/30 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" 
                placeholder="name@example.com" 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            {!isLogin && (
              <label className="flex flex-col gap-2 text-left">
                <span className="text-[10px] font-black uppercase tracking-widest ml-5 text-slate-400 dark:text-zinc-500">Base Country</span>
                <select 
                  className="w-full border text-sm rounded-full block px-6 py-4 transition-all outline-none focus:ring-2 focus:ring-maroon-900/30 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white appearance-none"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                >
                  {AFRICAN_COUNTRIES.map(c => <option key={c} value={c} className="bg-white dark:bg-zinc-950 text-slate-900 dark:text-white">{c}</option>)}
                </select>
              </label>
            )}

            <label className="flex flex-col gap-2 text-left">
              <span className="text-[10px] font-black uppercase tracking-widest ml-5 text-slate-400 dark:text-zinc-500">Password</span>
              <input 
                className="w-full border text-sm rounded-full block px-6 py-4 transition-all outline-none focus:ring-2 focus:ring-maroon-900/30 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" 
                placeholder="••••••••" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-maroon-900 hover:bg-maroon-800 disabled:opacity-50 text-white font-black rounded-full py-4 text-xs uppercase tracking-[0.25em] transition-all transform active:scale-[0.98] mt-4 shadow-xl flex items-center justify-center gap-3"
            >
              {loading && <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
              {loading ? loadingMsg : (isLogin ? 'Log In' : 'Sign Up')}
            </button>
          </form>
          <p className="mt-8 text-slate-400 dark:text-zinc-600 text-[10px] font-bold uppercase tracking-widest text-center">
            {isLogin ? "Don't have an account?" : "Already have an account?"} 
            <button onClick={() => setIsLogin(!isLogin)} className="ml-2 text-maroon-500 hover:text-slate-900 dark:hover:text-white transition-colors">
              {isLogin ? "Sign Up" : "Log In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
