
import React, { useState, useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../App';
import { Logo } from './Logo';

const AFRICAN_COUNTRIES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros", "Congo (Congo-Brazzaville)", "Congo (Democratic Republic)", "Djibouti", "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Ivory Coast", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "Sao Tome and Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe"
];

const PRIMARY_NICHES = [
  "Lifestyle", "Tech", "Beauty", "Fashion", "Travel", "Finance", "Food & Cooking", 
  "Fitness & Health", "Gaming", "Education", "Entertainment", "Music", "Sports", 
  "Business", "Parenting", "Art & Design", "Photography", "Comedy", "Motivation", "Other"
];

const CAMPAIGN_TYPES = [
  { id: 'ugc', label: 'UGC (User Generated Content)' },
  { id: 'reviews', label: 'Product Reviews' },
  { id: 'awareness', label: 'Brand Awareness' },
  { id: 'conversions', label: 'Sales & Conversions' },
  { id: 'tutorials', label: 'Tutorials & How-To' },
  { id: 'unboxing', label: 'Unboxing' }
];

const PREFERRED_INDUSTRIES = [
  "Tech", "Beauty", "Fashion", "Lifestyle", "Finance", "Food & Beverage", 
  "Health & Wellness", "Entertainment", "Travel", "Education", "E-commerce", "Automotive"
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

interface ServiceRate {
  id: string;
  name: string;
  description: string;
  deliverables: string;
  timeline: string;
  revisions: string;
  price: string;
}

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
    country: 'Nigeria',
    city: '',
    bio: '',
    tagline: '',
    primaryNiche: '',
    secondaryNiches: [] as string[],
    availableRemote: true,
    availableInPerson: false,
    selectedPlatforms: [] as string[],
    platformDetails: {} as Record<string, { 
      handle: string, 
      followers: string, 
      avgLikes: string,
      avgViews: string,
      engagement: string, 
      link: string, 
      fetching?: boolean, 
      verified?: boolean 
    }>,
    services: [] as ServiceRate[],
    audienceGender: { female: 50, male: 50 },
    audienceAge: { '18-24': 30, '25-34': 40, '35-44': 20, '45+': 10 },
    audienceLocations: [{ location: 'Nigeria', percent: 60 }] as { location: string, percent: number }[],
    pastClients: [] as string[],
    pastClientsCount: '',
    contactEmail: '',
    whatsapp: '',
    preferredCampaignTypes: [] as string[],
    preferredIndustries: [] as string[],
    termsAccepted: false,
    privacyAccepted: false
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
                country: profile.location || 'Nigeria',
                handle: profile.handle || '',
                avatarUrl: profile.avatar_url || profile.avatarUrl || '',
                contactEmail: profile.email || ''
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
        details[id] = { handle: '', followers: '', avgLikes: '', avgViews: '', engagement: '', link: '' };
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

  const toggleSecondaryNiche = (niche: string) => {
    setCreatorData(prev => ({
      ...prev,
      secondaryNiches: prev.secondaryNiches.includes(niche)
        ? prev.secondaryNiches.filter(n => n !== niche)
        : prev.secondaryNiches.length < 3 ? [...prev.secondaryNiches, niche] : prev.secondaryNiches
    }));
  };

  const toggleCampaignType = (type: string) => {
    setCreatorData(prev => ({
      ...prev,
      preferredCampaignTypes: prev.preferredCampaignTypes.includes(type)
        ? prev.preferredCampaignTypes.filter(t => t !== type)
        : [...prev.preferredCampaignTypes, type]
    }));
  };

  const togglePreferredIndustry = (industry: string) => {
    setCreatorData(prev => ({
      ...prev,
      preferredIndustries: prev.preferredIndustries.includes(industry)
        ? prev.preferredIndustries.filter(i => i !== industry)
        : [...prev.preferredIndustries, industry]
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

  const addService = () => {
    const newService: ServiceRate = {
      id: Date.now().toString(),
      name: '',
      description: '',
      deliverables: '',
      timeline: '',
      revisions: '1',
      price: ''
    };
    setCreatorData(prev => ({ ...prev, services: [...prev.services, newService] }));
  };

  const updateService = (id: string, field: string, value: string) => {
    setCreatorData(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
  };

  const removeService = (id: string) => {
    setCreatorData(prev => ({
      ...prev,
      services: prev.services.filter(s => s.id !== id)
    }));
  };

  const addAudienceLocation = () => {
    if (creatorData.audienceLocations.length < 5) {
      setCreatorData(prev => ({
        ...prev,
        audienceLocations: [...prev.audienceLocations, { location: '', percent: 0 }]
      }));
    }
  };

  const updateAudienceLocation = (index: number, field: string, value: string | number) => {
    setCreatorData(prev => ({
      ...prev,
      audienceLocations: prev.audienceLocations.map((loc, i) => 
        i === index ? { ...loc, [field]: value } : loc
      )
    }));
  };

  const removeAudienceLocation = (index: number) => {
    setCreatorData(prev => ({
      ...prev,
      audienceLocations: prev.audienceLocations.filter((_, i) => i !== index)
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
      const totalReachValue = creatorData.selectedPlatforms.reduce((acc, p) => {
        const fValue = creatorData.platformDetails[p]?.followers || '0';
        const f = parseInt(fValue.replace(/[^0-9]/g, '') || '0');
        return acc + f;
      }, 0);

      const avgEngagement = creatorData.selectedPlatforms.reduce((acc, p) => {
        const eng = parseFloat(creatorData.platformDetails[p]?.engagement || '0');
        return acc + eng;
      }, 0) / (creatorData.selectedPlatforms.length || 1);

      const extendedData = {
        stats: { 
          totalReach: totalReachValue > 1000000 ? (totalReachValue/1000000).toFixed(1) + 'M' : 
                      totalReachValue > 1000 ? (totalReachValue/1000).toFixed(1) + 'k' : totalReachValue.toString(), 
          engagement: avgEngagement.toFixed(1) + '%', 
          avgLikes: creatorData.selectedPlatforms[0] ? creatorData.platformDetails[creatorData.selectedPlatforms[0]]?.avgLikes || '0' : '0', 
          completion: "95%" 
        },
        platforms: creatorData.selectedPlatforms.reduce((acc, p) => {
          acc[p] = { 
            ...creatorData.platformDetails[p], 
            bio: creatorData.tagline,
            reach: creatorData.platformDetails[p]?.followers || '0',
            followers: creatorData.platformDetails[p]?.followers || '0'
          };
          return acc;
        }, {} as any),
        audience: { 
          geo: creatorData.audienceLocations.map(loc => ({ country: loc.location, percent: loc.percent })),
          gender: creatorData.audienceGender,
          age: creatorData.audienceAge
        },
        niche: {
          primary: creatorData.primaryNiche,
          secondary: creatorData.secondaryNiches
        },
        services: creatorData.services,
        availability: {
          remote: creatorData.availableRemote,
          inPerson: creatorData.availableInPerson
        },
        preferences: {
          campaignTypes: creatorData.preferredCampaignTypes,
          industries: creatorData.preferredIndustries
        },
        contact: {
          email: creatorData.contactEmail,
          whatsapp: creatorData.whatsapp
        },
        pastClients: creatorData.pastClients,
        pastClientsCount: creatorData.pastClientsCount
      };

      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: creatorData.fullName,
          handle: creatorData.handle.startsWith('@') ? creatorData.handle : `@${creatorData.handle}`,
          avatarUrl: creatorData.avatarUrl,
          location: `${creatorData.city ? creatorData.city + ', ' : ''}${creatorData.country}`,
          bio: creatorData.bio,
          specialization: creatorData.specialization,
          role: 'creator',
          extendedData: extendedData,
          onboarded: true
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save profile');
      }

      setUserName(creatorData.fullName.split(' ')[0]);
      setUserAvatar(creatorData.avatarUrl);
      setProfileExt(extendedData);
      setUserRole('creator');
      setView('dashboard');
    } catch (err: any) {
      console.error('Onboarding failed:', err);
      alert('Failed to save profile: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleFinishBrand = async () => {
    setLoading(true);
    try {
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

      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: brandData.companyName,
          handle: `@${brandData.companyName.toLowerCase().replace(/\s+/g, '')}`,
          avatarUrl: brandData.avatarUrl,
          location: brandData.location,
          bio: brandData.bio,
          role: 'brand',
          extendedData: extendedData,
          onboarded: true
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save profile');
      }

      setUserName(brandData.companyName);
      setUserAvatar(brandData.avatarUrl);
      setProfileExt(extendedData);
      setUserRole('brand');
      setView('dashboard');
    } catch (err: any) {
      console.error('Onboarding failed:', err);
      alert('Failed to save profile: ' + (err.message || 'Unknown error'));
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

  const totalSteps = selectedRole === 'creator' ? 7 : selectedRole === 'brand' ? 4 : selectedRole === 'admin' ? 1 : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white font-sans flex flex-col items-center py-12 px-6 transition-colors duration-500">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-12">
          <Logo iconOnly className="w-10 h-10" />
          <div className="flex items-center gap-4">
            {step > 0 && (
              <div className="flex gap-2">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map(i => (
                  <div key={i} className={`h-1.5 w-8 md:w-12 rounded-full transition-all ${step >= i ? 'bg-maroon-900' : 'bg-slate-200 dark:bg-zinc-800'}`}></div>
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
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Basic Information</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Tell us who you are and how you want to be known.</p>
                </div>
                
                <div className="space-y-5">
                  <Input label="Full Name / Display Name" value={creatorData.fullName} onChange={(v: string) => setCreatorData({...creatorData, fullName: v})} placeholder="Your full name" />
                  <Input label="Username / Creator Handle" value={creatorData.handle} onChange={(v: string) => setCreatorData({...creatorData, handle: v})} placeholder="@username" />
                  
                  <label className="block space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Primary Niche</span>
                    <select 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-4 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all appearance-none"
                      value={creatorData.primaryNiche}
                      onChange={e => setCreatorData({...creatorData, primaryNiche: e.target.value})}
                    >
                      <option value="" className="bg-white dark:bg-zinc-900">Select your primary niche...</option>
                      {PRIMARY_NICHES.map(n => <option key={n} value={n} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">{n}</option>)}
                    </select>
                  </label>
                  
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Secondary Niches (Optional, max 3)</span>
                    <div className="flex flex-wrap gap-2">
                      {PRIMARY_NICHES.filter(n => n !== creatorData.primaryNiche).map(niche => (
                        <button
                          key={niche}
                          onClick={() => toggleSecondaryNiche(niche)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                            creatorData.secondaryNiches.includes(niche) 
                              ? 'bg-maroon-900 border-maroon-900 text-white' 
                              : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 hover:border-maroon-900/50'
                          }`}
                        >
                          {niche}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Input label="Short Bio / Tagline (max 150 chars)" value={creatorData.tagline} onChange={(v: string) => setCreatorData({...creatorData, tagline: v.slice(0, 150)})} placeholder="Digital storyteller bridging aesthetics and tech" maxLength={150} />
                  
                  <label className="block space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">About You</span>
                    <textarea 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-4 text-slate-900 dark:text-white font-medium outline-none focus:border-maroon-900 transition-all min-h-[100px] resize-none"
                      value={creatorData.bio}
                      onChange={e => setCreatorData({...creatorData, bio: e.target.value})}
                      placeholder="Tell brands about yourself, your content style, and what makes you unique..."
                    />
                  </label>
                </div>
                
                <div className="flex gap-4">
                  <button onClick={() => { setStep(0); setSelectedRole(null); }} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(2)}
                    disabled={!creatorData.fullName || !creatorData.handle || !creatorData.primaryNiche}
                    className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Location & Availability */}
            {step === 2 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Location & Availability</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Where are you based and what types of campaigns can you do?</p>
                </div>
                
                <div className="space-y-5">
                  <label className="block space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Country</span>
                    <select 
                      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-4 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all appearance-none"
                      value={creatorData.country}
                      onChange={e => setCreatorData({...creatorData, country: e.target.value})}
                    >
                      {AFRICAN_COUNTRIES.map(c => <option key={c} value={c} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">{c}</option>)}
                    </select>
                  </label>
                  
                  <Input label="City" value={creatorData.city} onChange={(v: string) => setCreatorData({...creatorData, city: v})} placeholder="Lagos, Nairobi, Cape Town..." />
                  
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Campaign Availability</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => setCreatorData({...creatorData, availableRemote: !creatorData.availableRemote})}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          creatorData.availableRemote 
                            ? 'bg-maroon-900/10 border-maroon-900 dark:bg-maroon-900/20' 
                            : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`material-symbols-outlined ${creatorData.availableRemote ? 'text-maroon-700' : 'text-slate-400'}`}>wifi</span>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">Remote Campaigns</p>
                            <p className="text-xs text-slate-500">Work from anywhere</p>
                          </div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => setCreatorData({...creatorData, availableInPerson: !creatorData.availableInPerson})}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          creatorData.availableInPerson 
                            ? 'bg-maroon-900/10 border-maroon-900 dark:bg-maroon-900/20' 
                            : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`material-symbols-outlined ${creatorData.availableInPerson ? 'text-maroon-700' : 'text-slate-400'}`}>location_on</span>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">In-Person Campaigns</p>
                            <p className="text-xs text-slate-500">Events & on-location</p>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(3)} className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {/* Step 3: Social Media Accounts */}
            {step === 3 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Social Media Accounts</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Connect your platforms and provide your current stats.</p>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Select Your Platforms</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {PLATFORMS.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => togglePlatform(p.id)}
                        className={`flex flex-col items-center p-4 rounded-2xl border transition-all ${
                          creatorData.selectedPlatforms.includes(p.id) 
                            ? 'bg-maroon-900/10 border-maroon-900 dark:bg-maroon-900/20' 
                            : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-maroon-900/50'
                        }`}
                      >
                        <span className={`material-symbols-outlined text-2xl mb-2 ${creatorData.selectedPlatforms.includes(p.id) ? 'text-maroon-700' : 'text-slate-400'}`}>{p.icon}</span>
                        <span className={`text-xs font-bold ${creatorData.selectedPlatforms.includes(p.id) ? 'text-maroon-700 dark:text-white' : 'text-slate-500'}`}>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {creatorData.selectedPlatforms.map(platformId => {
                  const platform = PLATFORMS.find(p => p.id === platformId);
                  if (!platform) return null;
                  
                  return (
                    <div key={platformId} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/5">
                        <span className="material-symbols-outlined text-maroon-700">{platform.icon}</span>
                        <span className="font-bold text-slate-900 dark:text-white">{platform.label}</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                          label="Profile Link" 
                          value={creatorData.platformDetails[platformId]?.link || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'link', v)} 
                          placeholder={`https://${platformId}.com/yourhandle`}
                        />
                        <Input 
                          label="Handle" 
                          value={creatorData.platformDetails[platformId]?.handle || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'handle', v)} 
                          placeholder="@yourhandle"
                        />
                        <Input 
                          label="Followers Count" 
                          value={creatorData.platformDetails[platformId]?.followers || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'followers', v)} 
                          placeholder="e.g. 50000 or 50k"
                        />
                        <Input 
                          label="Average Likes" 
                          value={creatorData.platformDetails[platformId]?.avgLikes || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'avgLikes', v)} 
                          placeholder="e.g. 2000"
                        />
                        <Input 
                          label="Average Views" 
                          value={creatorData.platformDetails[platformId]?.avgViews || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'avgViews', v)} 
                          placeholder="e.g. 10000"
                        />
                        <Input 
                          label="Engagement Rate (%)" 
                          value={creatorData.platformDetails[platformId]?.engagement || ''} 
                          onChange={(v: string) => updatePlatformDetail(platformId, 'engagement', v)} 
                          placeholder="e.g. 4.5"
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(4)}
                    disabled={creatorData.selectedPlatforms.length === 0}
                    className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Services & Rates */}
            {step === 4 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Services & Rates</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Define your service offerings and pricing.</p>
                </div>

                <div className="space-y-4">
                  {creatorData.services.map((service, index) => (
                    <div key={service.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                        <span className="font-bold text-slate-900 dark:text-white">Service {index + 1}</span>
                        <button onClick={() => removeService(service.id)} className="text-red-500 hover:text-red-400 text-xs font-bold">Remove</button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                          label="Service Name" 
                          value={service.name} 
                          onChange={(v: string) => updateService(service.id, 'name', v)} 
                          placeholder="e.g. Instagram Story Package"
                        />
                        <Input 
                          label="Price (USD)" 
                          value={service.price} 
                          onChange={(v: string) => updateService(service.id, 'price', v)} 
                          placeholder="e.g. 500"
                        />
                        <Input 
                          label="Deliverables" 
                          value={service.deliverables} 
                          onChange={(v: string) => updateService(service.id, 'deliverables', v)} 
                          placeholder="e.g. 3 Stories + 1 Reel"
                        />
                        <Input 
                          label="Delivery Timeline" 
                          value={service.timeline} 
                          onChange={(v: string) => updateService(service.id, 'timeline', v)} 
                          placeholder="e.g. 3-5 days"
                        />
                        <Input 
                          label="Revisions Included" 
                          value={service.revisions} 
                          onChange={(v: string) => updateService(service.id, 'revisions', v)} 
                          placeholder="e.g. 2"
                        />
                      </div>
                      
                      <label className="block space-y-2">
                        <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Description</span>
                        <textarea 
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-medium outline-none focus:border-maroon-900 transition-all min-h-[60px] resize-none text-sm"
                          value={service.description}
                          onChange={e => updateService(service.id, 'description', e.target.value)}
                          placeholder="Describe what's included in this service..."
                        />
                      </label>
                    </div>
                  ))}
                  
                  <button 
                    onClick={addService}
                    className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/10 text-slate-500 hover:border-maroon-900 hover:text-maroon-900 transition-all font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">add</span>
                    Add Service
                  </button>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(3)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(5)} className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {/* Step 5: Audience Insights */}
            {step === 5 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Audience Insights</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Help brands understand your audience demographics.</p>
                </div>

                <div className="space-y-6">
                  {/* Gender Distribution */}
                  <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Gender Distribution</span>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500">Female (%)</label>
                        <input 
                          type="number" 
                          min="0" 
                          max="100"
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900"
                          value={creatorData.audienceGender.female}
                          onChange={e => setCreatorData({...creatorData, audienceGender: { female: parseInt(e.target.value) || 0, male: 100 - (parseInt(e.target.value) || 0) }})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500">Male (%)</label>
                        <input 
                          type="number"
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-bold outline-none"
                          value={creatorData.audienceGender.male}
                          disabled
                        />
                      </div>
                    </div>
                  </div>

                  {/* Age Range */}
                  <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Age Distribution (%)</span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(creatorData.audienceAge).map(([range, value]) => (
                        <div key={range} className="space-y-2">
                          <label className="text-xs text-slate-500">{range}</label>
                          <input 
                            type="number" 
                            min="0" 
                            max="100"
                            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900"
                            value={value}
                            onChange={e => setCreatorData({...creatorData, audienceAge: {...creatorData.audienceAge, [range]: parseInt(e.target.value) || 0}})}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Locations */}
                  <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">Top Audience Locations</span>
                      {creatorData.audienceLocations.length < 5 && (
                        <button onClick={addAudienceLocation} className="text-maroon-700 text-xs font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">add</span> Add Location
                        </button>
                      )}
                    </div>
                    <div className="space-y-3">
                      {creatorData.audienceLocations.map((loc, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <select 
                            className="flex-1 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-medium outline-none focus:border-maroon-900 appearance-none"
                            value={loc.location}
                            onChange={e => updateAudienceLocation(index, 'location', e.target.value)}
                          >
                            <option value="">Select country...</option>
                            {AFRICAN_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                            <option value="United States">United States</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="Other">Other</option>
                          </select>
                          <input 
                            type="number" 
                            min="0" 
                            max="100"
                            className="w-20 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 text-center"
                            value={loc.percent}
                            onChange={e => updateAudienceLocation(index, 'percent', parseInt(e.target.value) || 0)}
                            placeholder="%"
                          />
                          {index > 0 && (
                            <button onClick={() => removeAudienceLocation(index)} className="text-red-500 hover:text-red-400">
                              <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(4)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(6)} className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {/* Step 6: Contact & Preferences */}
            {step === 6 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Contact & Preferences</h1>
                  <p className="text-slate-500 dark:text-zinc-500">How should brands reach you and what types of work do you prefer?</p>
                </div>

                <div className="space-y-5">
                  <Input label="Preferred Contact Email" value={creatorData.contactEmail} onChange={(v: string) => setCreatorData({...creatorData, contactEmail: v})} placeholder="your@email.com" />
                  <Input label="WhatsApp Number (Optional)" value={creatorData.whatsapp} onChange={(v: string) => setCreatorData({...creatorData, whatsapp: v})} placeholder="+234 XXX XXX XXXX" />
                  
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Preferred Campaign Types</span>
                    <div className="flex flex-wrap gap-2">
                      {CAMPAIGN_TYPES.map(type => (
                        <button
                          key={type.id}
                          onClick={() => toggleCampaignType(type.id)}
                          className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                            creatorData.preferredCampaignTypes.includes(type.id) 
                              ? 'bg-maroon-900 border-maroon-900 text-white' 
                              : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 hover:border-maroon-900/50'
                          }`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Preferred Industries</span>
                    <div className="flex flex-wrap gap-2">
                      {PREFERRED_INDUSTRIES.map(industry => (
                        <button
                          key={industry}
                          onClick={() => togglePreferredIndustry(industry)}
                          className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                            creatorData.preferredIndustries.includes(industry) 
                              ? 'bg-maroon-900 border-maroon-900 text-white' 
                              : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 hover:border-maroon-900/50'
                          }`}
                        >
                          {industry}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <Input label="Past Clients / Brands Worked With (comma separated)" value={creatorData.pastClients.join(', ')} onChange={(v: string) => setCreatorData({...creatorData, pastClients: v.split(',').map(s => s.trim()).filter(Boolean)})} placeholder="MTN, Jumia, GTBank..." />
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(5)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button onClick={() => setStep(7)} className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all shadow-lg">Continue</button>
                </div>
              </div>
            )}

            {/* Step 7: Review & Submit */}
            {step === 7 && (
              <div className="animate-fade-in text-left space-y-8 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 text-slate-900 dark:text-white">Review & Submit</h1>
                  <p className="text-slate-500 dark:text-zinc-500">Review your information and accept our terms to complete your profile.</p>
                </div>

                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
                    <div className="size-16 rounded-full bg-maroon-900/10 flex items-center justify-center overflow-hidden">
                      {creatorData.avatarUrl ? (
                        <img src={creatorData.avatarUrl} className="size-full object-cover" alt="" />
                      ) : (
                        <span className="material-symbols-outlined text-maroon-700 text-2xl">person</span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-slate-900 dark:text-white">{creatorData.fullName || 'Your Name'}</p>
                      <p className="text-slate-500 text-sm">{creatorData.handle ? (creatorData.handle.startsWith('@') ? creatorData.handle : `@${creatorData.handle}`) : '@yourhandle'}</p>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    <button onClick={() => fileInputRef.current?.click()} className="ml-auto px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-500 hover:text-maroon-700 transition-all">
                      {creatorData.avatarUrl ? 'Change Photo' : 'Add Photo'}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-slate-400">Niche:</span> <span className="text-slate-900 dark:text-white font-medium">{creatorData.primaryNiche || '-'}</span></div>
                    <div><span className="text-slate-400">Location:</span> <span className="text-slate-900 dark:text-white font-medium">{creatorData.city ? `${creatorData.city}, ${creatorData.country}` : creatorData.country}</span></div>
                    <div><span className="text-slate-400">Platforms:</span> <span className="text-slate-900 dark:text-white font-medium">{creatorData.selectedPlatforms.length > 0 ? creatorData.selectedPlatforms.join(', ') : '-'}</span></div>
                    <div><span className="text-slate-400">Services:</span> <span className="text-slate-900 dark:text-white font-medium">{creatorData.services.length} defined</span></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={creatorData.termsAccepted}
                      onChange={e => setCreatorData({...creatorData, termsAccepted: e.target.checked})}
                      className="mt-1 size-5 rounded border-slate-300 text-maroon-900 focus:ring-maroon-900"
                    />
                    <span className="text-sm text-slate-600 dark:text-zinc-400">
                      I confirm all information provided is accurate and I accept the <a href="#" className="text-maroon-700 hover:underline">Content Africa Terms & Conditions</a>
                    </span>
                  </label>
                  
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={creatorData.privacyAccepted}
                      onChange={e => setCreatorData({...creatorData, privacyAccepted: e.target.checked})}
                      className="mt-1 size-5 rounded border-slate-300 text-maroon-900 focus:ring-maroon-900"
                    />
                    <span className="text-sm text-slate-600 dark:text-zinc-400">
                      I accept the <a href="#" className="text-maroon-700 hover:underline">Privacy Policy</a>
                    </span>
                  </label>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/20 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-amber-600">info</span>
                    <div>
                      <p className="text-sm font-medium text-amber-800 dark:text-amber-400">Profile Review</p>
                      <p className="text-xs text-amber-700 dark:text-amber-500">After submission, your profile will be reviewed by our team. Once approved, you'll appear in the Creator Discovery and be visible to brands.</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(6)} className="flex-1 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={handleFinishCreator}
                    disabled={loading || !creatorData.termsAccepted || !creatorData.privacyAccepted}
                    className="flex-[2] bg-maroon-900 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Submitting...
                      </>
                    ) : (
                      'Submit for Review'
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Brand Onboarding Flow */}
        {selectedRole === 'brand' && (
          <>
            {step === 1 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Company Information</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Tell us about your brand.</p>
                </div>
                
                <div className="space-y-6">
                  <Input label="Company Name" value={brandData.companyName} onChange={(v: string) => setBrandData({...brandData, companyName: v})} placeholder="Your Company Ltd." />
                  <Input label="Contact Person Name" value={brandData.contactName} onChange={(v: string) => setBrandData({...brandData, contactName: v})} placeholder="John Doe" />
                  <Input label="Website" value={brandData.website} onChange={(v: string) => setBrandData({...brandData, website: v})} placeholder="https://yourcompany.com" />
                  <label className="block space-y-3">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Base Location</span>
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
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Select the industry that best describes your brand.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {INDUSTRIES.map(ind => (
                    <button 
                      key={ind.id}
                      onClick={() => setBrandData({...brandData, industry: ind.id})}
                      className={`p-5 rounded-[2rem] border text-left transition-all ${brandData.industry === ind.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                    >
                      <span className={`material-symbols-outlined text-2xl mb-3 block ${brandData.industry === ind.id ? 'text-maroon-700' : 'text-slate-400'}`}>{ind.icon}</span>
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
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">What are you looking to achieve with influencer marketing?</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {CAMPAIGN_GOALS.map(goal => (
                    <button 
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={`p-5 rounded-[2rem] border text-left transition-all ${brandData.selectedGoals.includes(goal.id) ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                    >
                      <span className={`material-symbols-outlined text-2xl mb-3 block ${brandData.selectedGoals.includes(goal.id) ? 'text-maroon-700' : 'text-slate-400'}`}>{goal.icon}</span>
                      <p className={`font-bold text-sm ${brandData.selectedGoals.includes(goal.id) ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{goal.label}</p>
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={() => setStep(4)}
                    disabled={brandData.selectedGoals.length === 0}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Budget & Platforms</h1>
                  <p className="text-slate-500 dark:text-zinc-500 text-lg">Set your typical campaign budget and preferred platforms.</p>
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Typical Campaign Budget</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {BUDGET_RANGES.map(range => (
                        <button 
                          key={range.id}
                          onClick={() => setBrandData({...brandData, budgetRange: range.id})}
                          className={`p-5 rounded-[2rem] border text-left transition-all ${brandData.budgetRange === range.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                        >
                          <p className={`font-black text-lg mb-1 ${brandData.budgetRange === range.id ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{range.label}</p>
                          <p className="text-slate-500 dark:text-zinc-500 text-xs">{range.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Preferred Platforms</span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {PLATFORMS.map(p => (
                        <button 
                          key={p.id}
                          onClick={() => toggleBrandPlatform(p.id)}
                          className={`flex flex-col items-center p-4 rounded-2xl border transition-all ${brandData.preferredPlatforms.includes(p.id) ? 'bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-maroon-900/50'}`}
                        >
                          <span className={`material-symbols-outlined text-2xl mb-2 ${brandData.preferredPlatforms.includes(p.id) ? 'text-maroon-700' : 'text-slate-400'}`}>{p.icon}</span>
                          <span className={`text-xs font-bold ${brandData.preferredPlatforms.includes(p.id) ? 'text-maroon-700 dark:text-white' : 'text-slate-500'}`}>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(3)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">Back</button>
                  <button 
                    onClick={handleFinishBrand}
                    disabled={loading}
                    className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-50 shadow-lg flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Finishing...
                      </>
                    ) : (
                      'Complete Setup'
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Admin Onboarding */}
        {selectedRole === 'admin' && step === 1 && (
          <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Admin Setup</h1>
              <p className="text-slate-500 dark:text-zinc-500 text-lg">Complete your administrator profile.</p>
            </div>
            
            <div className="space-y-6">
              <Input label="Admin Name" value={adminData.fullName} onChange={(v: string) => setAdminData({...adminData, fullName: v})} placeholder="Your Name" />
              
              <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-900/20 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-emerald-600">verified</span>
                  <div>
                    <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">Admin Access Verified</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-500">You've been authenticated with administrator privileges.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleFinishAdmin}
              disabled={loading || !adminData.fullName}
              className="w-full bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-50 shadow-lg flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Setting up...
                </>
              ) : (
                'Complete Admin Setup'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const Input: React.FC<{label: string, value: string, onChange: (v: string) => void, placeholder?: string, maxLength?: number}> = ({ label, value, onChange, placeholder, maxLength }) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">{label}</span>
    <input 
      type="text"
      className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-4 text-slate-900 dark:text-white font-medium outline-none focus:border-maroon-900 transition-all"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
    />
  </label>
);
