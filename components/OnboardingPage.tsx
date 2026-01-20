import React, { useState, useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

const ALLOWED_COUNTRIES = [
  "Nigeria", "Kenya", "South Africa", "Ghana", "Botswana", "Uganda", "Algeria", "Morocco"
].sort();

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', icon: '📸', color: 'from-pink-500 to-purple-600' },
  { id: 'tiktok', label: 'TikTok', icon: '🎵', color: 'from-black to-gray-800' },
  { id: 'youtube', label: 'YouTube', icon: '▶️', color: 'from-red-500 to-red-700' },
  { id: 'twitter', label: 'X (Twitter)', icon: '𝕏', color: 'from-gray-800 to-black' }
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

interface PlatformData {
  handle: string;
  followers: string;
  avgLikes: string;
  engagement: string;
  verified: boolean;
  fetching: boolean;
}

interface PortfolioItem {
  id: string;
  title: string;
  link: string;
  type: 'video' | 'image' | 'link';
}

export const OnboardingPage: React.FC = () => {
  const { setView, setUserName, setUserAvatar, setProfileExt, setUserRole, isDark, authUser } = useContext(ThemeContext);
  const [step, setStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState<'creator' | 'brand' | 'admin' | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [adminCodeVerified, setAdminCodeVerified] = useState(false);
  const [adminSecretCode, setAdminSecretCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [creatorData, setCreatorData] = useState({
    fullName: '',
    handle: '',
    avatarUrl: '',
    country: 'Nigeria',
    selectedPlatforms: [] as string[],
    platformDetails: {} as Record<string, PlatformData>,
    portfolio: [] as PortfolioItem[]
  });

  const [brandData, setBrandData] = useState({
    companyName: '',
    contactName: '',
    avatarUrl: '',
    website: '',
    location: 'Nigeria',
    industry: 'tech',
    budgetRange: 'medium'
  });

  const [adminData, setAdminData] = useState({
    fullName: '',
    avatarUrl: ''
  });

  const [phylloConfig, setPhylloConfig] = useState<{ configured: boolean; environment: string } | null>(null);
  const [phylloUserId, setPhylloUserId] = useState<string | null>(null);
  const [phylloConnecting, setPhylloConnecting] = useState(false);
  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/phyllo/config')
      .then(res => res.json())
      .then(data => setPhylloConfig(data))
      .catch(() => setPhylloConfig({ configured: false, environment: 'sandbox' }));
  }, []);

  const openPhylloConnect = async (workPlatformId?: string) => {
    if (!phylloConfig?.configured) {
      console.log('Phyllo not configured, using manual entry');
      return;
    }

    setPhylloConnecting(true);

    try {
      const response = await fetch('/api/phyllo/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: creatorData.fullName || 'Creator' })
      });

      if (!response.ok) {
        setPhylloConnecting(false);
        return;
      }

      const { userId, token, environment } = await response.json();
      setPhylloUserId(userId);

      const PhylloConnect = (window as any).PhylloConnect;
      if (!PhylloConnect) {
        console.error('PhylloConnect SDK not loaded');
        setPhylloConnecting(false);
        return;
      }

      const config: any = {
        clientDisplayName: 'Content Africa',
        environment: environment || 'sandbox',
        userId: userId,
        token: token,
        redirect: false,
      };

      if (workPlatformId) {
        config.workPlatformId = workPlatformId;
      }

      const phylloConnect = PhylloConnect.initialize(config);

      phylloConnect.on('accountConnected', async (accountId: string, workPlatformId: string, userId: string) => {
        console.log('Account connected:', accountId, workPlatformId);
        await fetchPhylloProfiles(userId);
        setPhylloConnecting(false);
      });

      phylloConnect.on('accountDisconnected', (accountId: string, workPlatformId: string, userId: string) => {
        console.log('Account disconnected:', accountId);
      });

      phylloConnect.on('tokenExpired', (userId: string) => {
        console.log('Token expired for user:', userId);
        setPhylloConnecting(false);
      });

      phylloConnect.on('exit', (reason: string, userId: string) => {
        console.log('Phyllo exit:', reason);
        setPhylloConnecting(false);
      });

      phylloConnect.open();
    } catch (error) {
      console.error('Failed to open Phyllo Connect:', error);
      setPhylloConnecting(false);
    }
  };

  const fetchPhylloProfiles = async (userId: string) => {
    try {
      const response = await fetch(`/api/phyllo/profiles?phylloUserId=${userId}`, {
        credentials: 'include'
      });

      if (!response.ok) return;

      const profiles = await response.json();
      
      const newPlatformDetails: Record<string, PlatformData> = { ...creatorData.platformDetails };
      const newSelectedPlatforms: string[] = [...creatorData.selectedPlatforms];
      const connected: string[] = [];

      for (const profile of profiles) {
        const platformId = profile.platform?.toLowerCase();
        if (!platformId) continue;

        connected.push(platformId);
        
        if (!newSelectedPlatforms.includes(platformId)) {
          newSelectedPlatforms.push(platformId);
        }

        const followers = profile.followers || 0;
        const engagement = followers > 0 ? ((profile.avgLikes || 0) / followers * 100).toFixed(2) : '0';

        newPlatformDetails[platformId] = {
          handle: profile.username || '',
          followers: followers.toString(),
          avgLikes: (profile.avgLikes || 0).toString(),
          engagement: engagement,
          verified: true,
          fetching: false
        };

        if (profile.id) {
          try {
            const engagementRes = await fetch(`/api/phyllo/engagement/${profile.id}`, {
              credentials: 'include'
            });
            if (engagementRes.ok) {
              const engData = await engagementRes.json();
              if (engData.avgLikes) {
                newPlatformDetails[platformId].avgLikes = engData.avgLikes.toString();
                const engRate = followers > 0 ? (engData.avgLikes / followers * 100).toFixed(2) : '0';
                newPlatformDetails[platformId].engagement = engRate;
              }
            }
          } catch (e) {
            console.log('Could not fetch engagement for', platformId);
          }
        }
      }

      setConnectedPlatforms(connected);
      setCreatorData(prev => ({
        ...prev,
        selectedPlatforms: newSelectedPlatforms,
        platformDetails: newPlatformDetails
      }));
    } catch (error) {
      console.error('Failed to fetch Phyllo profiles:', error);
    }
  };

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
                country: profile.location || 'Nigeria',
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
        details[id] = { handle: '', followers: '', avgLikes: '', engagement: '', verified: false, fetching: false };
      }
      return { ...prev, selectedPlatforms: selected, platformDetails: details };
    });
  };

  const updatePlatformDetail = (platform: string, field: string, value: string | boolean) => {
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
    
    updatePlatformDetail(platform, 'fetching', true);
    
    try {
      const response = await fetch('/api/social-media/fetch-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ platform, handle })
      });

      if (response.ok) {
        const data = await response.json();
        setCreatorData(prev => ({
          ...prev,
          platformDetails: {
            ...prev.platformDetails,
            [platform]: {
              ...prev.platformDetails[platform],
              followers: data.followers?.toString() || prev.platformDetails[platform]?.followers || '',
              avgLikes: data.avgLikes?.toString() || '',
              engagement: data.engagement?.toString() || '',
              verified: true,
              fetching: false
            }
          }
        }));
      } else {
        updatePlatformDetail(platform, 'fetching', false);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      updatePlatformDetail(platform, 'fetching', false);
    }
  };

  const addPortfolioItem = () => {
    const newItem: PortfolioItem = {
      id: Date.now().toString(),
      title: '',
      link: '',
      type: 'link'
    };
    setCreatorData(prev => ({ ...prev, portfolio: [...prev.portfolio, newItem] }));
  };

  const updatePortfolioItem = (id: string, field: string, value: string) => {
    setCreatorData(prev => ({
      ...prev,
      portfolio: prev.portfolio.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removePortfolioItem = (id: string) => {
    setCreatorData(prev => ({
      ...prev,
      portfolio: prev.portfolio.filter(item => item.id !== id)
    }));
  };

  const handleCreatorComplete = async () => {
    setLoading(true);
    try {
      const totalFollowers = Object.values(creatorData.platformDetails).reduce((sum: number, p: PlatformData) => {
        return sum + (parseInt(p.followers.replace(/,/g, '')) || 0);
      }, 0);

      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role: 'creator',
          fullName: creatorData.fullName,
          handle: creatorData.handle,
          avatarUrl: creatorData.avatarUrl,
          location: creatorData.country,
          onboarded: true,
          extendedData: {
            platforms: creatorData.platformDetails,
            portfolio: creatorData.portfolio,
            totalFollowers
          }
        })
      });

      if (response.ok) {
        const profile = await response.json();
        setUserName(creatorData.fullName);
        setUserAvatar(creatorData.avatarUrl);
        setUserRole('creator');
        setProfileExt({
          platforms: creatorData.platformDetails,
          portfolio: creatorData.portfolio,
          totalFollowers
        });
        setView('dashboard');
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBrandComplete = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role: 'brand',
          fullName: brandData.companyName,
          handle: `@${brandData.companyName.toLowerCase().replace(/\s+/g, '')}`,
          avatarUrl: brandData.avatarUrl,
          location: brandData.location,
          onboarded: true,
          extendedData: {
            contactName: brandData.contactName,
            website: brandData.website,
            industry: brandData.industry,
            budgetRange: brandData.budgetRange
          }
        })
      });

      if (response.ok) {
        setUserName(brandData.companyName);
        setUserAvatar(brandData.avatarUrl);
        setUserRole('brand');
        setView('dashboard');
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminComplete = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role: 'admin',
          fullName: adminData.fullName,
          avatarUrl: adminData.avatarUrl,
          onboarded: true,
          adminCode: adminSecretCode
        })
      });

      if (response.ok) {
        setUserName(adminData.fullName);
        setUserAvatar(adminData.avatarUrl);
        setUserRole('admin');
        setView('admin');
      }
    } catch (error) {
      console.error('Failed to save admin profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: string) => {
    const n = parseInt(num.replace(/,/g, ''));
    if (isNaN(n)) return num;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const creatorSteps = ['Basic Info', 'Social Media', 'Portfolio'];
  const brandSteps = ['Company Info', 'Preferences'];

  return (
    <div className={`min-h-screen w-full ${isDark ? 'bg-[#0A0A0F]' : 'bg-slate-50'} flex flex-col`}>
      <div className="p-6 flex items-center justify-between">
        <Logo size="sm" />
        <button 
          onClick={() => setView('landing')}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm font-medium flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Home
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {step === 0 && (
            <div className="text-center animate-fade-in">
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Welcome to Content Africa</h1>
              <p className="text-slate-500 dark:text-zinc-400 text-lg mb-12">How would you like to use the platform?</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => { setSelectedRole('creator'); setStep(1); }}
                  className="group p-8 rounded-3xl bg-white dark:bg-zinc-900/50 border-2 border-slate-200 dark:border-zinc-800 hover:border-primary transition-all text-left"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-primary text-3xl">person</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">I'm a Creator</h3>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm">Build your portfolio, connect with brands, and grow your influence.</p>
                </button>

                <button 
                  onClick={() => { setSelectedRole('brand'); setStep(1); }}
                  className="group p-8 rounded-3xl bg-white dark:bg-zinc-900/50 border-2 border-slate-200 dark:border-zinc-800 hover:border-primary transition-all text-left"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-blue-500 text-3xl">business</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">I'm a Brand</h3>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm">Find influencers, launch campaigns, and grow your brand awareness.</p>
                </button>
              </div>
            </div>
          )}

          {selectedRole === 'creator' && step > 0 && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-3 mb-8">
                {creatorSteps.map((s, i) => (
                  <React.Fragment key={s}>
                    <div className={`flex items-center gap-2 ${i + 1 <= step ? 'text-primary' : 'text-slate-400 dark:text-zinc-600'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        i + 1 < step ? 'bg-primary text-white' : 
                        i + 1 === step ? 'bg-primary/20 border-2 border-primary text-primary' : 
                        'bg-slate-100 dark:bg-zinc-800 text-slate-400'
                      }`}>
                        {i + 1 < step ? '✓' : i + 1}
                      </div>
                      <span className="text-sm font-medium hidden sm:block">{s}</span>
                    </div>
                    {i < creatorSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 ${i + 1 < step ? 'bg-primary' : 'bg-slate-200 dark:bg-zinc-800'}`}></div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {step === 1 && (
                <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Basic Information</h2>
                  <p className="text-slate-500 dark:text-zinc-500 mb-8">Let's start with your basic details.</p>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={creatorData.fullName}
                        onChange={(e) => setCreatorData(prev => ({ ...prev, fullName: e.target.value }))}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Username/Handle *</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">@</span>
                        <input
                          type="text"
                          value={creatorData.handle.replace('@', '')}
                          onChange={(e) => setCreatorData(prev => ({ ...prev, handle: e.target.value.replace('@', '') }))}
                          placeholder="yourhandle"
                          className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Country *</label>
                      <select
                        value={creatorData.country}
                        onChange={(e) => setCreatorData(prev => ({ ...prev, country: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      >
                        {ALLOWED_COUNTRIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-4 mt-10">
                    <button 
                      onClick={() => { setStep(0); setSelectedRole(null); }}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => setStep(2)}
                      disabled={!creatorData.fullName || !creatorData.handle}
                      className="flex-[2] py-3.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Connect Your Social Media</h2>
                  <p className="text-slate-500 dark:text-zinc-500 mb-6">Add your social accounts to showcase your reach. Connect via OAuth for verified stats or enter manually.</p>

                  {phylloConfig?.configured && (
                    <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-primary/10 to-orange-500/10 border border-primary/20">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">verified</span>
                            Auto-Connect Your Accounts
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                            Securely connect via OAuth to auto-fetch verified follower counts and engagement stats.
                          </p>
                        </div>
                        <button
                          onClick={() => openPhylloConnect()}
                          disabled={phylloConnecting}
                          className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2 shrink-0"
                        >
                          {phylloConnecting ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Connecting...
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-sm">link</span>
                              Connect Accounts
                            </>
                          )}
                        </button>
                      </div>
                      {connectedPlatforms.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {connectedPlatforms.map(p => (
                            <span key={p} className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">check_circle</span>
                              {p.charAt(0).toUpperCase() + p.slice(1)} connected
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-slate-500 dark:text-zinc-500 mb-4 font-medium uppercase tracking-wide">Or select platforms to add manually:</p>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {PLATFORMS.map(platform => (
                      <button
                        key={platform.id}
                        onClick={() => togglePlatform(platform.id)}
                        className={`p-4 rounded-2xl border-2 transition-all text-left ${
                          creatorData.selectedPlatforms.includes(platform.id)
                            ? connectedPlatforms.includes(platform.id) 
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                              : 'border-primary bg-primary/5'
                            : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{platform.icon}</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{platform.label}</span>
                          {connectedPlatforms.includes(platform.id) && (
                            <span className="ml-auto material-symbols-outlined text-emerald-500 text-lg">verified</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {creatorData.selectedPlatforms.length > 0 && (
                    <div className="space-y-6">
                      {creatorData.selectedPlatforms.map(platformId => {
                        const platform = PLATFORMS.find(p => p.id === platformId)!;
                        const details = creatorData.platformDetails[platformId] || {};
                        
                        return (
                          <div key={platformId} className="p-5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700">
                            <div className="flex items-center gap-3 mb-4">
                              <span className="text-xl">{platform.icon}</span>
                              <span className="font-semibold text-slate-900 dark:text-white">{platform.label}</span>
                              {details.verified && (
                                <span className="ml-auto px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                                  Verified
                                </span>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-zinc-500 mb-1.5">Username</label>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={details.handle || ''}
                                    onChange={(e) => updatePlatformDetail(platformId, 'handle', e.target.value)}
                                    placeholder="@username"
                                    className="flex-1 px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                                  />
                                  <button
                                    onClick={() => fetchSocialStats(platformId, details.handle)}
                                    disabled={details.fetching || !details.handle}
                                    className="px-4 py-2.5 rounded-xl bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 disabled:opacity-50 transition-all flex items-center gap-1"
                                  >
                                    {details.fetching ? (
                                      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                    ) : (
                                      <>
                                        <span className="material-symbols-outlined text-sm">sync</span>
                                        Fetch
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                              
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-zinc-500 mb-1.5">Followers</label>
                                <input
                                  type="text"
                                  value={details.followers || ''}
                                  onChange={(e) => updatePlatformDetail(platformId, 'followers', e.target.value)}
                                  placeholder="e.g. 50000"
                                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-zinc-500 mb-1.5">Avg. Likes per Post</label>
                                <input
                                  type="text"
                                  value={details.avgLikes || ''}
                                  onChange={(e) => updatePlatformDetail(platformId, 'avgLikes', e.target.value)}
                                  placeholder="e.g. 2000"
                                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 dark:text-zinc-500 mb-1.5">Engagement Rate (%)</label>
                                <input
                                  type="text"
                                  value={details.engagement || ''}
                                  onChange={(e) => updatePlatformDetail(platformId, 'engagement', e.target.value)}
                                  placeholder="e.g. 4.5"
                                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex gap-4 mt-10">
                    <button 
                      onClick={() => setStep(1)}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => setStep(3)}
                      className="flex-[2] py-3.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 transition-all"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Your Portfolio</h2>
                  <p className="text-slate-500 dark:text-zinc-500 mb-8">Add links to your best work. You can always add more later in your profile.</p>

                  <div className="space-y-4 mb-6">
                    {creatorData.portfolio.map((item, index) => (
                      <div key={item.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 space-y-3">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => updatePortfolioItem(item.id, 'title', e.target.value)}
                              placeholder="Title (e.g. Fashion Campaign for Brand X)"
                              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                            />
                            <input
                              type="text"
                              value={item.link}
                              onChange={(e) => updatePortfolioItem(item.id, 'link', e.target.value)}
                              placeholder="Link (e.g. https://instagram.com/p/...)"
                              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white text-sm"
                            />
                          </div>
                          <button
                            onClick={() => removePortfolioItem(item.id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                          >
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={addPortfolioItem}
                    className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-500 font-semibold hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">add</span>
                    Add Portfolio Item
                  </button>

                  <p className="text-center text-sm text-slate-400 dark:text-zinc-600 mt-4">
                    You can skip this step and add portfolio items later from your dashboard.
                  </p>

                  <div className="flex gap-4 mt-10">
                    <button 
                      onClick={() => setStep(2)}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleCreatorComplete}
                      disabled={loading}
                      className="flex-[2] py-3.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Setting up...
                        </>
                      ) : (
                        <>
                          Complete Setup
                          <span className="material-symbols-outlined">arrow_forward</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedRole === 'brand' && step > 0 && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-3 mb-8">
                {brandSteps.map((s, i) => (
                  <React.Fragment key={s}>
                    <div className={`flex items-center gap-2 ${i + 1 <= step ? 'text-primary' : 'text-slate-400 dark:text-zinc-600'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        i + 1 < step ? 'bg-primary text-white' : 
                        i + 1 === step ? 'bg-primary/20 border-2 border-primary text-primary' : 
                        'bg-slate-100 dark:bg-zinc-800 text-slate-400'
                      }`}>
                        {i + 1 < step ? '✓' : i + 1}
                      </div>
                      <span className="text-sm font-medium hidden sm:block">{s}</span>
                    </div>
                    {i < brandSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 ${i + 1 < step ? 'bg-primary' : 'bg-slate-200 dark:bg-zinc-800'}`}></div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {step === 1 && (
                <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Company Information</h2>
                  <p className="text-slate-500 dark:text-zinc-500 mb-8">Tell us about your brand.</p>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Company Name *</label>
                      <input
                        type="text"
                        value={brandData.companyName}
                        onChange={(e) => setBrandData(prev => ({ ...prev, companyName: e.target.value }))}
                        placeholder="Your company name"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Contact Person *</label>
                      <input
                        type="text"
                        value={brandData.contactName}
                        onChange={(e) => setBrandData(prev => ({ ...prev, contactName: e.target.value }))}
                        placeholder="Your name"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Website</label>
                      <input
                        type="url"
                        value={brandData.website}
                        onChange={(e) => setBrandData(prev => ({ ...prev, website: e.target.value }))}
                        placeholder="https://yourcompany.com"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Location *</label>
                      <select
                        value={brandData.location}
                        onChange={(e) => setBrandData(prev => ({ ...prev, location: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      >
                        {ALLOWED_COUNTRIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-4 mt-10">
                    <button 
                      onClick={() => { setStep(0); setSelectedRole(null); }}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => setStep(2)}
                      disabled={!brandData.companyName || !brandData.contactName}
                      className="flex-[2] py-3.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Campaign Preferences</h2>
                  <p className="text-slate-500 dark:text-zinc-500 mb-8">Help us match you with the right creators.</p>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-3">Industry *</label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {INDUSTRIES.map(ind => (
                          <button
                            key={ind.id}
                            onClick={() => setBrandData(prev => ({ ...prev, industry: ind.id }))}
                            className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                              brandData.industry === ind.id
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:border-slate-300'
                            }`}
                          >
                            <span className="material-symbols-outlined text-lg">{ind.icon}</span>
                            <span className="text-sm font-medium">{ind.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-3">Monthly Budget Range</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {BUDGET_RANGES.map(budget => (
                          <button
                            key={budget.id}
                            onClick={() => setBrandData(prev => ({ ...prev, budgetRange: budget.id }))}
                            className={`p-4 rounded-xl border-2 transition-all text-left ${
                              brandData.budgetRange === budget.id
                                ? 'border-primary bg-primary/5'
                                : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="font-semibold text-slate-900 dark:text-white">{budget.label}</div>
                            <div className="text-xs text-slate-500 dark:text-zinc-500 mt-1">{budget.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 mt-10">
                    <button 
                      onClick={() => setStep(1)}
                      className="flex-1 py-3.5 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleBrandComplete}
                      disabled={loading}
                      className="flex-[2] py-3.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Setting up...
                        </>
                      ) : (
                        <>
                          Complete Setup
                          <span className="material-symbols-outlined">arrow_forward</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedRole === 'admin' && step === 1 && (
            <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-8 border border-slate-200 dark:border-zinc-800 animate-fade-in">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-emerald-500 text-3xl">admin_panel_settings</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Admin Setup</h2>
                <p className="text-slate-500 dark:text-zinc-500">Complete your administrator profile.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={adminData.fullName}
                    onChange={(e) => setAdminData(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <button 
                onClick={handleAdminComplete}
                disabled={loading || !adminData.fullName}
                className="w-full mt-10 py-3.5 rounded-xl font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Setting up...
                  </>
                ) : (
                  <>
                    Complete Admin Setup
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
