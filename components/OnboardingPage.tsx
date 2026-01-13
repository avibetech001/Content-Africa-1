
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

export const OnboardingPage: React.FC = () => {
  const { setView, setUserName, setUserAvatar, setProfileExt } = useContext(ThemeContext);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    handle: '',
    avatarUrl: '',
    specialization: 'influencer',
    location: 'Nigeria',
    bio: '',
    selectedPlatforms: [] as string[],
    platformDetails: {} as Record<string, { handle: string, followers: string, engagement: string, link: string }>
  });

  useEffect(() => {
    const loadInit = async () => {
      const email = localStorage.getItem('ca_session_email');
      if (email) {
        const profile = await dbService.getProfile(email);
        if (profile) {
          setFormData(prev => ({
            ...prev,
            fullName: profile.full_name || '',
            location: profile.location || 'Nigeria',
            handle: profile.handle || '',
            avatarUrl: profile.avatar_url || `https://picsum.photos/seed/${email}/200`
          }));
        }
      }
    };
    loadInit();
  }, []);

  const togglePlatform = (id: string) => {
    setFormData(prev => {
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

  const updatePlatformDetail = (platform: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      platformDetails: {
        ...prev.platformDetails,
        [platform]: { ...prev.platformDetails[platform], [field]: value }
      }
    }));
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
        setFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const email = localStorage.getItem('ca_session_email') || 'guest@contentafrica.io';
      const totalReachValue = formData.selectedPlatforms.reduce((acc, p) => {
        const fValue = formData.platformDetails[p]?.followers || '0';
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
        platforms: formData.selectedPlatforms.reduce((acc, p) => {
          acc[p] = { ...formData.platformDetails[p], bio: "" };
          return acc;
        }, {} as any),
        audience: { geo: [{ country: formData.location, percent: 100 }] }
      };

      await dbService.upsertProfile(email, {
        full_name: formData.fullName,
        handle: formData.handle.startsWith('@') ? formData.handle : `@${formData.handle}`,
        avatar_url: formData.avatarUrl,
        location: formData.location,
        bio: formData.bio,
        specialization: formData.specialization,
        extended_data: extendedData,
        onboarded: true
      });

      setUserName(formData.fullName.split(' ')[0]);
      setUserAvatar(formData.avatarUrl);
      setProfileExt(extendedData);
      setView('dashboard');
    } catch (err) {
      console.error('Onboarding failed:', err);
      alert('Failed to save profile. Proceeding anyway...');
      setView('dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white font-sans flex flex-col items-center py-12 px-6 transition-colors duration-500">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-12">
          <Logo iconOnly className="w-10 h-10" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-1.5 w-16 rounded-full transition-all ${step >= i ? 'bg-maroon-900' : 'bg-slate-200 dark:bg-zinc-800'}`}></div>
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="animate-fade-in text-left space-y-10 max-w-2xl mx-auto">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">Identity & Base</h1>
              <p className="text-slate-500 dark:text-zinc-500 text-lg">Tell us who you are and where you're based.</p>
            </div>
            
            <div className="space-y-6">
              <Input label="Full Name" value={formData.fullName} onChange={(v: string) => setFormData({...formData, fullName: v})} placeholder="Amara Okoro" />
              <Input label="Desired Handle" value={formData.handle} onChange={(v: string) => setFormData({...formData, handle: v})} placeholder="@username" />
              <label className="block space-y-3">
                <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Base Country</span>
                <select 
                  className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[1.5rem] p-5 text-slate-900 dark:text-white font-bold outline-none focus:border-maroon-900 transition-all appearance-none"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                >
                  {AFRICAN_COUNTRIES.map(c => <option key={c} value={c} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">{c}</option>)}
                </select>
              </label>
            </div>
            
            <button 
              onClick={() => setStep(2)}
              disabled={!formData.fullName || !formData.handle}
              className="w-full bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all disabled:opacity-30 shadow-lg"
            >
              Confirm Identity
            </button>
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
                  onClick={() => setFormData({...formData, specialization: spec.id})}
                  className={`p-6 rounded-[2rem] border text-left transition-all ${formData.specialization === spec.id ? 'bg-maroon-900/5 dark:bg-maroon-900/10 border-maroon-900' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-maroon-900/30'}`}
                >
                  <p className={`font-black text-lg mb-1 ${formData.specialization === spec.id ? 'text-maroon-700 dark:text-white' : 'text-slate-900 dark:text-white'}`}>{spec.label}</p>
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
                  className={`flex items-center gap-2 px-6 py-3 rounded-full border text-xs font-bold transition-all ${formData.selectedPlatforms.includes(p.id) ? 'bg-maroon-900 border-maroon-900 text-white' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-500'}`}
                >
                  <span className="material-symbols-outlined text-sm">{p.icon}</span>
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-8">
              {formData.selectedPlatforms.map(pId => {
                const platform = PLATFORMS.find(p => p.id === pId);
                return (
                  <div key={pId} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 space-y-8 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-maroon-700 dark:text-maroon-500 text-3xl">{platform?.icon}</span>
                      <h3 className="text-slate-900 dark:text-white font-black uppercase tracking-widest text-sm">{platform?.label} Metrics</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <Input label="Platform Handle" value={formData.platformDetails[pId].handle} onChange={(v: string) => updatePlatformDetail(pId, 'handle', v)} placeholder="@username" />
                      <Input label="Follower Count" value={formData.platformDetails[pId].followers} onChange={(v: string) => updatePlatformDetail(pId, 'followers', v)} placeholder="e.g. 50k" />
                      <Input label="Engagement Rate" value={formData.platformDetails[pId].engagement} onChange={(v: string) => updatePlatformDetail(pId, 'engagement', v)} placeholder="e.g. 5.2%" />
                      <Input label="Profile Link" value={formData.platformDetails[pId].link} onChange={(v: string) => updatePlatformDetail(pId, 'link', v)} placeholder="https://..." />
                    </div>
                  </div>
                );
              })}
              {formData.selectedPlatforms.length === 0 && (
                <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30 max-w-2xl mx-auto">
                   <p className="font-black uppercase tracking-widest text-xs text-slate-400">Select at least one platform to continue</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 max-w-2xl mx-auto">
              <button onClick={() => setStep(2)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 transition-all">Back</button>
              <button 
                onClick={() => setStep(4)} 
                disabled={formData.selectedPlatforms.length === 0}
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
                  <img src={formData.avatarUrl || 'https://via.placeholder.com/150'} className="size-32 rounded-[2.5rem] object-cover border-2 border-maroon-900/20" alt="Avatar Preview" />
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
                  <Input label="Direct Link" value={formData.avatarUrl.startsWith('data:') ? '' : formData.avatarUrl} onChange={(v: string) => setFormData({...formData, avatarUrl: v})} placeholder="https://..." />
                </div>
              </div>

              <label className="block space-y-3">
                <span className="text-[10px] font-black uppercase text-slate-400 dark:text-zinc-600 ml-4">Bio / About You</span>
                <textarea 
                  className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-6 text-slate-900 dark:text-white font-medium outline-none h-48 focus:border-maroon-900 transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-800"
                  placeholder="Tell brands why they should work with you..."
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                />
              </label>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(3)} className="flex-1 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs border border-slate-200 dark:border-white/10 text-slate-500 transition-all">Back</button>
              <button 
                onClick={handleFinish} 
                disabled={loading || !formData.bio}
                className="flex-[2] bg-maroon-900 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-maroon-800 text-white transition-all flex items-center justify-center disabled:opacity-30 shadow-xl"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Launch Dashboard'}
              </button>
            </div>
          </div>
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
