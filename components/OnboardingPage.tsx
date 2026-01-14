
import React, { useState, useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';
import { dbService } from '../services/dbService';

const AFRICAN_COUNTRIES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros", "Congo (Congo-Brazzaville)", "Congo (Democratic Republic)", "Djibouti", "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Ivory Coast", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "Sao Tome and Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe"
];

const SPECIALIZATIONS = [
  { id: 'influencer', label: 'Influencer / Content Creator', desc: 'Promote products/services using your personal brand and audience reach.' },
  { id: 'smm', label: 'Social Media Manager', desc: 'Manage brand accounts, engagement strategies, and community.' },
  { id: 'editor', label: 'Video Editor', desc: 'Craft high-quality video content for reels, shorts, and long-form.' },
  { id: 'writer', label: 'Copywriter / Script Writer', desc: 'Write compelling captions, scripts, and content strategies.' }
];

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', icon: 'photo_camera' },
  { id: 'tiktok', label: 'TikTok', icon: 'music_note' },
  { id: 'youtube', label: 'YouTube', icon: 'smart_display' },
  { id: 'twitter', label: 'X (Twitter)', icon: 'chat' }
];

const INDUSTRIES = [
  { id: 'fashion', label: 'Fashion & Beauty', icon: 'styler' },
  { id: 'tech', label: 'Technology', icon: 'devices' },
  { id: 'food', label: 'Food & Beverage', icon: 'restaurant' },
  { id: 'health', label: 'Health & Wellness', icon: 'favorite' },
  { id: 'finance', label: 'Finance & Fintech', icon: 'account_balance' },
  { id: 'entertainment', label: 'Entertainment', icon: 'movie' },
  { id: 'travel', label: 'Travel & Hospitality', icon: 'flight' },
  { id: 'education', label: 'Education', icon: 'school' },
  { id: 'ecommerce', label: 'E-commerce & Retail', icon: 'shopping_cart' },
  { id: 'other', label: 'Other', icon: 'category' }
];

const BUDGET_RANGES = [
  { id: 'small', label: '$500 - $2,000', desc: 'Micro-influencer campaigns' },
  { id: 'medium', label: '$2,000 - $10,000', desc: 'Mid-tier creator partnerships' },
  { id: 'large', label: '$10,000 - $50,000', desc: 'Major influencer collaborations' },
  { id: 'enterprise', label: '$50,000+', desc: 'Large-scale campaigns' }
];

const CAMPAIGN_GOALS = [
  { id: 'awareness', label: 'Brand Awareness', icon: 'visibility' },
  { id: 'engagement', label: 'Engagement & Community', icon: 'groups' },
  { id: 'sales', label: 'Sales & Conversions', icon: 'trending_up' },
  { id: 'content', label: 'Content Creation', icon: 'videocam' },
  { id: 'launch', label: 'Product Launch', icon: 'rocket_launch' },
  { id: 'ugc', label: 'User-Generated Content', icon: 'person_play' }
];

export const OnboardingPage: React.FC = () => {
  const { setView, setUserName, setUserAvatar, setProfileExt, setUserRole } = useContext(ThemeContext);
  const [step, setStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState<'creator' | 'brand' | 'admin' | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [adminCodeVerified, setAdminCodeVerified] = useState(false);
  const [adminSecretCode, setAdminSecretCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [adminData, setAdminData] = useState({
    fullName: '',
    avatarUrl: ''
  });
  
  const [creatorData, setCreatorData] = useState({
    fullName: '',
    handle: '',
    avatarUrl: '',
    specialization: 'influencer',
    location: 'Nigeria',
    bio: '',
    selectedPlatforms: [] as string[],
    platformDetails: {} as Record<string, { handle: string, followers: string, engagement: string, link: string, fetching?: boolean, verified?: boolean }>
  });
  
  const [fetchingStats, setFetchingStats] = useState<Record<string, boolean>>({});

  const [brandData, setBrandData] = useState({
    companyName: '',
    contactName: '',
    avatarUrl: '',
    website: '',
    location: 'Nigeria',
    industry: 'tech',
    selectedGoals: [] as string[],
    budgetRange: 'medium',
    bio: '',
    preferredPlatforms: [] as string[]
  });

  useEffect(() => {
    const checkAdminCode = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const adminCode = urlParams.get('admin_code');
      
      if (adminCode) {
        try {
          const response = await fetch('/api/verify-admin-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: adminCode })
          });
          const data = await response.json();
          if (data.valid) {
            setIsAdminSignup(true);
            setAdminCodeVerified(true);
            setAdminSecretCode(adminCode);
            setSelectedRole('admin');
            setStep(1);
            window.history.replaceState({}, '', window.location.pathname);
          }
        } catch (err) {
          console.error('Admin code verification failed:', err);
        }
      }
    };
    checkAdminCode();
  }, []);

  useEffect(() => {
    const loadInit = async () => {
      const storedRole = sessionStorage.getItem('onboarding_role');
      if (storedRole === 'creator' || storedRole === 'brand') {
        setSelectedRole(storedRole);
        setStep(1);
        sessionStorage.removeItem('onboarding_role');
      }
      
      try {
        const response = await fetch('/api/my/profile', { credentials: 'include' });
        if (response.ok) {
          const profile = await response.json();
          if (profile && !profile.onboarded) {
            const role = profile.role as 'creator' | 'brand';
            if (role === 'brand') {
              setSelectedRole('brand');
              setBrandData(prev => ({
                ...prev,
                companyName: profile.full_name || profile.fullName || '',
                contactName: profile.full_name || profile.fullName || '',
                location: profile.location || 'Nigeria',
                avatarUrl: profile.avatar_url || profile.avatarUrl || ''
              }));
              setStep(1);
            } else if (role === 'creator') {
              setSelectedRole('creator');
              setCreatorData(prev => ({
                ...prev,
                fullName: profile.full_name || profile.fullName || '',
                location: profile.location || 'Nigeria',
                handle: profile.handle || '',
                avatarUrl: profile.avatar_url || profile.avatarUrl || ''
              }));
              setStep(1);
            }
            return;
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
      
      const email = localStorage.getItem('ca_session_email');
      if (email) {
        const profile = await dbService.getProfile(email);
        if (profile) {
          if (profile.role === 'brand') {
            setSelectedRole('brand');
            setBrandData(prev => ({
              ...prev,
              companyName: profile.full_name || '',
              location: profile.location || 'Nigeria',
              avatarUrl: profile.avatar_url || ''
            }));
          } else {
            setCreatorData(prev => ({
              ...prev,
              fullName: profile.full_name || '',
              location: profile.location || 'Nigeria',
              handle: profile.handle || '',
              avatarUrl: profile.avatar_url || `https://picsum.photos/seed/${email}/200`
            }));
          }
        }
      }
    };
    loadInit();
  }, []);

  const togglePlatform = (id: string) => {
    setCreatorData(prev => {
      const selected = prev.selectedPlatforms.includes(id) 
        ? prev.selectedPlatforms.filter(p => p !== id)
        : [...prev.selectedPlatforms, id];
      
      const details = { ...prev.platformDetails };
      if (!details[id]) {
        details[id] = { handle: '', followers: '', engagement: '', link: '' };
      }
      return { ...prev, selectedPlatforms: selected, platformDetails: details };
    });
  };

  const toggleBrandPlatform = (id: string) => {
    setBrandData(prev => ({
      ...prev,
      preferredPlatforms: prev.preferredPlatforms.includes(id)
        ? prev.preferredPlatforms.filter(p => p !== id)
        : [...prev.preferredPlatforms, id]
    }));
  };

  const toggleGoal = (id: string) => {
    setBrandData(prev => ({
      ...prev,
      selectedGoals: prev.selectedGoals.includes(id)
        ? prev.selectedGoals.filter(g => g !== id)
        : [...prev.selectedGoals, id]
    }));
  };

  const updatePlatformDetail = (platform: string, field: string, value: string) => {
    setCreatorData(prev => ({
      ...prev,
      platformDetails: {
        ...prev.platformDetails,
        [platform]: { ...prev.platformDetails[platform], [field]: value }
      }
    }));
  };
  
  const fetchSocialStats = async (platform: string, handle: string) => {
    if (!handle || handle.length < 2) return;
    
    setFetchingStats(prev => ({ ...prev, [platform]: true }));
    
    try {
      const response = await fetch('/api/social/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, handle })
      });
      
      if (response.ok) {
        const stats = await response.json();
        setCreatorData(prev => ({
          ...prev,
          platformDetails: {
            ...prev.platformDetails,
            [platform]: {
              ...prev.platformDetails[platform],
              followers: stats.followers || prev.platformDetails[platform]?.followers || '',
              engagement: stats.engagementRate || prev.platformDetails[platform]?.engagement || '',
              link: stats.profileUrl || prev.platformDetails[platform]?.link || '',
              verified: stats.verified
            }
          }
        }));
      }
    } catch (error) {
      console.error('Failed to fetch social stats:', error);
    } finally {
      setFetchingStats(prev => ({ ...prev, [platform]: false }));
    }
  };
  
  const handlePlatformHandleChange = (platform: string, value: string) => {
    updatePlatformDetail(platform, 'handle', value);
  };
  
  const handleFetchStats = (platform: string, handle: string) => {
    fetchSocialStats(platform, handle);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image too large. Please select a file under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (selectedRole === 'creator') {
          setCreatorData(prev => ({ ...prev, avatarUrl: reader.result as string }));
        } else {
          setBrandData(prev => ({ ...prev, avatarUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFinishCreator = async () => {
    setLoading(true);
    try {
      const email = localStorage.getItem('ca_session_email') || 'guest@contentafrica.io';
      const totalReachValue = creatorData.selectedPlatforms.reduce((acc, p) => {
        const fValue = creatorData.platformDetails[p]?.followers || '0';
        const f = parseInt(fValue.replace(/[^0-9]/g, '') || '0');
        return acc + f;
      }, 0);

      const extendedData = {
        stats: { 
          totalReach: totalReachValue > 1000 ? (totalReachValue/1000).toFixed(1) + 'k' : totalReachValue.toString(), 
          engagement: "4.5%", 
          avgLikes: "1.2k", 
          completion: "95%" 
        },
        platforms: creatorData.selectedPlatforms.reduce((acc, p) => {
          acc[p] = { ...creatorData.platformDetails[p], bio: "" };
          return acc;
        }, {} as any),
        audience: { geo: [{ country: creatorData.location, percent: 100 }] }
      };

      await dbService.upsertProfile(email, {
        full_name: creatorData.fullName,
        handle: creatorData.handle.startsWith('@') ? creatorData.handle : `@${creatorData.handle}`,
        avatar_url: creatorData.avatarUrl,
        location: creatorData.location,
        bio: creatorData.bio,
        specialization: creatorData.specialization,
        role: 'creator',
        extended_data: extendedData,
        onboarded: true
      });

      setUserName(creatorData.fullName.split(' ')[0]);
      setUserAvatar(creatorData.avatarUrl);
      setProfileExt(extendedData);
      setUserRole('creator');
      setView('dashboard');
    } catch (err) {
      console.error('Onboarding failed:', err);
      alert('Failed to save profile. Proceeding anyway...');
      setView('dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishBrand = async () => {
    setLoading(true);
    try {
      const email = localStorage.getItem('ca_session_email') || 'guest@contentafrica.io';

      const extendedData = {
        brand: {
          contactName: brandData.contactName,
          website: brandData.website,
          industry: brandData.industry,
          goals: brandData.selectedGoals,
          budgetRange: brandData.budgetRange,
          preferredPlatforms: brandData.preferredPlatforms
        }
      };

      await dbService.upsertProfile(email, {
        full_name: brandData.companyName,
        handle: `@${brandData.companyName.toLowerCase().replace(/\s+/g, '')}`,
        avatar_url: brandData.avatarUrl,
        location: brandData.location,
        bio: brandData.bio,
        role: 'brand',
        extended_data: extendedData,
        onboarded: true
      });

      setUserName(brandData.companyName);
      setUserAvatar(brandData.avatarUrl);
      setProfileExt(extendedData);
      setUserRole('brand');
      setView('dashboard');
    } catch (err) {
      console.error('Onboarding failed:', err);
      alert('Failed to save profile. Proceeding anyway...');
      setView('dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishAdmin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: adminData.fullName || 'Platform Admin',
          handle: `@admin_${Date.now()}`,
          avatarUrl: adminData.avatarUrl || 'https://ui-avatars.com/api/?name=Admin&background=7e1122&color=fff',
          location: 'Global',
          bio: 'Platform Administrator',
          role: 'admin',
          extendedData: { isAdmin: true },
          onboarded: true,
          adminCode: adminSecretCode
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create admin profile');
      }

      setUserName(adminData.fullName || 'Admin');
      setUserAvatar(adminData.avatarUrl || '');
      setProfileExt({ isAdmin: true });
      setUserRole('admin');
      setView('admin');
    } catch (err: any) {
      console.error('Admin onboarding failed:', err);
      alert('Failed to save admin profile: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = selectedRole === 'creator' ? 4 : selectedRole === 'brand' ? 4 : selectedRole === 'admin' ? 1 : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white font-sans flex flex-col items-center py-12 px-6 transition-colors duration-500">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-12">
          <Logo iconOnly className="w-10 h-10" />
          <div className="flex items-center gap-4">
            {step > 0 && (
              <div className="flex gap-2">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map(i => (
                  <div key={i} className={`h-1.5 w-12 md:w-16 rounded-full transition-all ${step >= i ? 'bg-maroon-900' : 'bg-slate-200 dark:bg-zinc-800'}`}></div>
                ))}
              </div>
            )}
            <a
              href="/api/logout"
              className="text-xs font-bold text-slate-500 hover:text-maroon-700 dark:text-zinc-500 dark:hover:text-maroon-400 transition-colors"
            >
              Log out
            </a>
          </div>
        </div>

        {step === 0 && (
          <div className="animate-fade-in text-center space-y-10 max-w-2xl mx-auto">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Welcome to Content Africa</h1>
              <p className="text-slate-500 dark:text-zinc-500 text-lg">How would you like to use our platform?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => { setSelectedRole('creator'); setStep(1); }}
                className="group p-8 rounded-[2.5rem] border-2 text-left transition-all bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-maroon-900 hover:bg-maroon-900/5"
              >
                <div className="size-16 rounded-2xl bg-maroon-900/10 flex items-center justify-center mb-6 group-hover:bg-maroon-900/20 transition-all">
                  <span className="material-symbols-outlined text-maroon-700 text-3xl">person</span>
                </div>
                <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">I'm a Creator</h3>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">Showcase your content, connect with brands, and grow your influence.</p>
              </button>

              <button
                onClick={() => { setSelectedRole('brand'); setStep(1); }}
                className="group p-8 rounded-[2.5rem] border-2 text-left transition-all bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-maroon-900 hover:bg-maroon-900/5"
              >
                <div className="size-16 rounded-2xl bg-maroon-900/10 flex items-center justify-center mb-6 group-hover:bg-maroon-900/20 transition-all">
                  <span className="material-symbols-outlined text-maroon-700 text-3xl">business</span>
                </div>
                <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">I'm a Brand</h3>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">Discover top creators, run campaigns, and amplify your reach across Africa.</p>
              </button>
            </div>
          </div>
        )}

        {selectedRole === 'creator' && (
          <>
            {step === 1 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Identity & Base</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Tell us who you are and where you're based.</p>
                </div>
                
                <div className="space-y-6">
                  <Input label="Full Name" value={creatorData.fullName} onChange={(v: string) => setCreatorData({...creatorData, fullName: v})} placeholder="Amara Okoro" />
                  <Input label="Desired Handle" value={creatorData.handle} onChange={(v: string) => setCreatorData({...creatorData, handle: v})} placeholder="@username" />
                  <label className="block space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Base Country</span>
                    <select 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-5 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all appearance-none"
                      value={creatorData.location}
                      onChange={e => setCreatorData({...creatorData, location: e.target.value})}
                    >
                      {AFRICAN_COUNTRIES.map(c => <option key={c} value={c} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">{c}</option>)}
                    </select>
                  </label>
                </div>
                
                <div className="flex gap-4">
                  <button onClick={() => { setStep(0); setSelectedRole(null); }} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(2)}
                    disabled={!creatorData.fullName || !creatorData.handle}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">What's your craft?</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Select the role that best describes what you do.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {SPECIALIZATIONS.map(spec => (
                    <button 
                      key={spec.id}
                      onClick={() => setCreatorData({...creatorData, specialization: spec.id})}
                      className={`p-6 rounded-[2rem] border text-left transition-all ${creatorData.specialization === spec.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                    >
                      <p className={`font-black text-lg mb-1 ${creatorData.specialization === spec.id ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{spec.label}</p>
                      <p className="text-slate-500 dark:text-zinc-500 text-sm">{spec.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(3)} className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-fade-in text-left space-y-10">
                <div className="max-w-2xl mx-auto text-center md:text-left">
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Your Footprint</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Select platforms you use and add your stats.</p>
                </div>

                <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-8 max-w-2xl mx-auto">
                  {PLATFORMS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => togglePlatform(p.id)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-full border text-xs font-bold transition-all ${creatorData.selectedPlatforms.includes(p.id) ? 'bg-maroon-900 border-maroon-900 text-white' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-500'}`}
                    >
                      <span className="material-symbols-outlined text-sm">{p.icon}</span>
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-8">
                  {creatorData.selectedPlatforms.map(pId => {
                    const platform = PLATFORMS.find(p => p.id === pId);
                    return (
                      <div key={pId} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 space-y-8 shadow-sm">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-maroon-700 dark:text-maroon-500 text-3xl">{platform?.icon}</span>
                          <h3 className="text-slate-900 dark:text-white font-black uppercase tracking-widest text-sm">{platform?.label} Metrics</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          <div className="space-y-2">
                            <Input label="Platform Handle" value={creatorData.platformDetails[pId].handle} onChange={(v: string) => handlePlatformHandleChange(pId, v)} placeholder="@username" />
                            <button
                              type="button"
                              onClick={() => handleFetchStats(pId, creatorData.platformDetails[pId].handle)}
                              disabled={fetchingStats[pId] || !creatorData.platformDetails[pId].handle}
                              className="w-full py-2 px-4 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 bg-maroon-900/10 text-maroon-700 dark:text-maroon-400 hover:bg-maroon-900/20 disabled:opacity-40 transition-all"
                            >
                              {fetchingStats[pId] ? (
                                <>
                                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                                  Fetching...
                                </>
                              ) : (
                                <>
                                  <span className="material-symbols-outlined text-sm">cloud_download</span>
                                  Fetch Stats
                                </>
                              )}
                            </button>
                          </div>
                          <div className="relative">
                            <Input label="Follower Count" value={creatorData.platformDetails[pId].followers} onChange={(v: string) => updatePlatformDetail(pId, 'followers', v)} placeholder="e.g. 50k" />
                            {creatorData.platformDetails[pId].verified && (
                              <span className="absolute top-0 right-4 text-blue-500" title="Verified Account">
                                <span className="material-symbols-outlined text-lg">verified</span>
                              </span>
                            )}
                          </div>
                          <Input label="Engagement Rate" value={creatorData.platformDetails[pId].engagement} onChange={(v: string) => updatePlatformDetail(pId, 'engagement', v)} placeholder="e.g. 5.2%" />
                          <Input label="Profile Link" value={creatorData.platformDetails[pId].link} onChange={(v: string) => updatePlatformDetail(pId, 'link', v)} placeholder="https://..." />
                        </div>
                      </div>
                    );
                  })}
                  {creatorData.selectedPlatforms.length === 0 && (
                    <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30 max-w-2xl mx-auto">
                       <p className="font-black uppercase tracking-widest text-xs text-slate-400">Select at least one platform to continue</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 max-w-2xl mx-auto">
                  <button onClick={() => setStep(2)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 transition-all">Back</button>
                  <button 
                    onClick={() => setStep(4)} 
                    disabled={creatorData.selectedPlatforms.length === 0}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Almost Done
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Finishing Touch</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Set your profile picture and bio.</p>
                </div>

                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row items-center gap-8 bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-sm">
                    <div className="relative group shrink-0">
                      <img src={creatorData.avatarUrl || 'https://via.placeholder.com/150'} className="size-32 rounded-[2.5rem] object-cover border-2 border-maroon-900/20" alt="Avatar Preview" />
                    </div>
                    
                    <div className="flex-1 w-full space-y-4">
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full bg-maroon-900 hover:bg-maroon-800 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-md"
                      >
                        <span className="material-symbols-outlined text-lg">upload</span>
                        Upload From Device
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                      <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-slate-200 dark:border-white/5"></div>
                        <span className="flex-shrink mx-4 text-[9px] font-black uppercase text-slate-400 dark:text-zinc-700 tracking-widest">Or Link URL</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-white/5"></div>
                      </div>
                      <Input label="Direct Link" value={creatorData.avatarUrl.startsWith('data:') ? '' : creatorData.avatarUrl} onChange={(v: string) => setCreatorData({...creatorData, avatarUrl: v})} placeholder="https://..." />
                    </div>
                  </div>

                  <label className="block space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Bio / About You</span>
                    <textarea 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-6 text-slate-900 dark:text-white font-medium outline-none h-48 focus:border-maroon-900 transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-800"
                      placeholder="Tell brands why they should work with you..."
                      value={creatorData.bio}
                      onChange={e => setCreatorData({...creatorData, bio: e.target.value})}
                    />
                  </label>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(3)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 transition-all">Back</button>
                  <button 
                    onClick={handleFinishCreator} 
                    disabled={loading || !creatorData.bio}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all flex items-center justify-center disabled:opacity-30 shadow-xl"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Launch Dashboard'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {selectedRole === 'brand' && (
          <>
            {step === 1 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Company Details</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Tell us about your brand.</p>
                </div>
                
                <div className="space-y-6">
                  <Input label="Company Name" value={brandData.companyName} onChange={(v: string) => setBrandData({...brandData, companyName: v})} placeholder="Acme Corporation" />
                  <Input label="Contact Person" value={brandData.contactName} onChange={(v: string) => setBrandData({...brandData, contactName: v})} placeholder="John Smith" />
                  <Input label="Website" value={brandData.website} onChange={(v: string) => setBrandData({...brandData, website: v})} placeholder="https://yourcompany.com" />
                  <label className="block space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Headquarters</span>
                    <select 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-5 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all appearance-none"
                      value={brandData.location}
                      onChange={e => setBrandData({...brandData, location: e.target.value})}
                    >
                      {AFRICAN_COUNTRIES.map(c => <option key={c} value={c} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">{c}</option>)}
                    </select>
                  </label>
                </div>
                
                <div className="flex gap-4">
                  <button onClick={() => { setStep(0); setSelectedRole(null); }} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(2)}
                    disabled={!brandData.companyName || !brandData.contactName}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Your Industry</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">What sector does your brand operate in?</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {INDUSTRIES.map(ind => (
                    <button 
                      key={ind.id}
                      onClick={() => setBrandData({...brandData, industry: ind.id})}
                      className={`p-5 rounded-2xl border text-left transition-all flex flex-col items-center text-center gap-3 ${brandData.industry === ind.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                    >
                      <span className={`material-symbols-outlined text-2xl ${brandData.industry === ind.id ? 'text-maroon-700' : 'text-slate-400'}`}>{ind.icon}</span>
                      <p className={`font-bold text-sm ${brandData.industry === ind.id ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{ind.label}</p>
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(3)} className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Campaign Goals</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">What are you looking to achieve with creators?</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {CAMPAIGN_GOALS.map(goal => (
                    <button 
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={`p-5 rounded-2xl border text-left transition-all flex flex-col items-center text-center gap-3 ${brandData.selectedGoals.includes(goal.id) ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                    >
                      <span className={`material-symbols-outlined text-2xl ${brandData.selectedGoals.includes(goal.id) ? 'text-maroon-700' : 'text-slate-400'}`}>{goal.icon}</span>
                      <p className={`font-bold text-sm ${brandData.selectedGoals.includes(goal.id) ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{goal.label}</p>
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Campaign Budget Range</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {BUDGET_RANGES.map(budget => (
                      <button 
                        key={budget.id}
                        onClick={() => setBrandData({...brandData, budgetRange: budget.id})}
                        className={`p-5 rounded-2xl border text-left transition-all ${brandData.budgetRange === budget.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                      >
                        <p className={`font-black text-lg mb-1 ${brandData.budgetRange === budget.id ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{budget.label}</p>
                        <p className="text-slate-500 dark:text-zinc-500 text-sm">{budget.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(4)} 
                    disabled={brandData.selectedGoals.length === 0}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Almost Done
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Final Details</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Add your logo and tell creators about your brand.</p>
                </div>

                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row items-center gap-8 bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-sm">
                    <div className="relative group shrink-0">
                      <img src={brandData.avatarUrl || 'https://via.placeholder.com/150'} className="size-32 rounded-[2.5rem] object-cover border-2 border-maroon-900/20" alt="Logo Preview" />
                    </div>
                    
                    <div className="flex-1 w-full space-y-4">
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full bg-maroon-900 hover:bg-maroon-800 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-md"
                      >
                        <span className="material-symbols-outlined text-lg">upload</span>
                        Upload Logo
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                      <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-slate-200 dark:border-white/5"></div>
                        <span className="flex-shrink mx-4 text-[9px] font-black uppercase text-slate-400 dark:text-zinc-700 tracking-widest">Or Link URL</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-white/5"></div>
                      </div>
                      <Input label="Direct Link" value={brandData.avatarUrl.startsWith('data:') ? '' : brandData.avatarUrl} onChange={(v: string) => setBrandData({...brandData, avatarUrl: v})} placeholder="https://..." />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Preferred Platforms</h3>
                    <div className="flex flex-wrap gap-3">
                      {PLATFORMS.map(p => (
                        <button
                          key={p.id}
                          onClick={() => toggleBrandPlatform(p.id)}
                          className={`flex items-center gap-2 px-6 py-3 rounded-full border text-xs font-bold transition-all ${brandData.preferredPlatforms.includes(p.id) ? 'bg-maroon-900 border-maroon-900 text-white' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-500'}`}
                        >
                          <span className="material-symbols-outlined text-sm">{p.icon}</span>
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">About Your Brand</span>
                    <textarea 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-6 text-slate-900 dark:text-white font-medium outline-none h-48 focus:border-maroon-900 transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-800"
                      placeholder="Tell creators about your brand and what makes it unique..."
                      value={brandData.bio}
                      onChange={e => setBrandData({...brandData, bio: e.target.value})}
                    />
                  </label>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(3)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 transition-all">Back</button>
                  <button 
                    onClick={handleFinishBrand} 
                    disabled={loading || !brandData.bio}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all flex items-center justify-center disabled:opacity-30 shadow-xl"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Launch Dashboard'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {selectedRole === 'admin' && isAdminSignup && (
          <>
            {step === 1 && (
              <div className="animate-fade-in text-center space-y-10 max-w-2xl mx-auto">
                <div className="bg-maroon-900/10 border border-maroon-900/30 rounded-[2rem] p-6 mb-8">
                  <div className="flex items-center justify-center gap-3 text-maroon-700 dark:text-maroon-400">
                    <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
                    <span className="font-black uppercase tracking-widest text-sm">Admin Registration</span>
                  </div>
                </div>

                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Welcome, Admin</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Set up your administrator account to manage the platform.</p>
                </div>

                <div className="space-y-6 text-left">
                  <Input label="Your Full Name" value={adminData.fullName} onChange={(v: string) => setAdminData({...adminData, fullName: v})} placeholder="John Doe" />
                  <Input label="Profile Image URL (optional)" value={adminData.avatarUrl} onChange={(v: string) => setAdminData({...adminData, avatarUrl: v})} placeholder="https://..." />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={handleFinishAdmin} 
                    disabled={loading || !adminData.fullName}
                    className="flex-1 bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all flex items-center justify-center disabled:opacity-30 shadow-xl"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Access Admin Console'}
                  </button>
                </div>

                <p className="text-xs text-zinc-500">You will have full access to manage users, campaigns, content, and platform settings.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const Input = ({ label, value, onChange, placeholder }: any) => (
  <label className="block space-y-3">
    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">{label}</span>
    <input 
      type="text" 
      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-5 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-800 shadow-sm"
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </label>
);
