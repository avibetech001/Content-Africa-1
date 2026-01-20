
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BrandStrip } from './components/BrandStrip';
import { Features } from './components/Features';
import { StatsSection } from './components/StatsSection';
import { CreatorsGrid } from './components/CreatorsGrid';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { CreatorSearchAI } from './components/CreatorSearchAI';
import { ActiveCampaignsTable } from './components/ActiveCampaignsTable';
import { AuthPage } from './components/AuthPage';
import { DiscoveryPage } from './components/DiscoveryPage';
import { DashboardPage } from './components/DashboardPage';
import { AdminDashboard } from './components/AdminDashboard';
import { OnboardingPage } from './components/OnboardingPage';
import { CreatorProfileView } from './components/CreatorProfileView';
import { WorkflowSection } from './components/WorkflowSection';
import { ForCreatorsPage } from './components/ForCreatorsPage';
import { CreatorAcademy } from './components/CreatorAcademy';
import { AdminLoginPage } from './components/AdminLoginPage';
import { CourseDetail } from './components/CourseDetail';
import { LessonViewer } from './components/LessonViewer';
import { PageTransition } from './components/animations/PageTransition';
import { ParallaxBackground } from './components/animations/ParallaxContainer';

interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

export type ViewType = 'landing' | 'auth' | 'discovery' | 'dashboard' | 'profile' | 'onboarding' | 'admin' | 'creators' | 'adminLogin' | 'academy' | 'course-detail' | 'lesson';
export type DashboardTab = 'dashboard' | 'campaigns' | 'analytics' | 'messages' | 'payments' | 'settings' | 'proposals' | 'portfolio' | 'marketplace' | 'learning' | 'influencer_search' | 'budget' | 'invoices' | 'my_courses' | 'services' | 'orders' | 'withdraw' | 'transactions' | 'support';

interface BrandingConfig {
  primaryColor: string;
  bgDark: string;
  accentColor: string;
  logoUrl?: string;
}

interface SiteContent {
  hero: {
    badge: string;
    title: string;
    titleGradient: string;
    subtitle: string;
    primaryCTA: string;
    secondaryCTA: string;
  };
  features: {
    title: string;
    highlight: string;
    subtitle: string;
    brandItems: Array<{ icon: string; title: string; desc: string }>;
    creatorItems: Array<{ icon: string; title: string; desc: string }>;
  };
  stats: Array<{ value: string; label: string }>;
  finalCTA: {
    title: string;
    highlight: string;
    subtitle: string;
    buttonText: string;
  };
}

const DEFAULT_CONTENT: SiteContent = {
  hero: {
    badge: "#1 Influencer Platform",
    title: "The Heart of",
    titleGradient: "African Influence",
    subtitle: "Connect with top-tier creators and scale your brand across the continent. Seamlessly connect businesses with the voices that matter.",
    primaryCTA: "Hire Creator",
    secondaryCTA: "Become a Creator"
  },
  features: {
    title: "Powering the",
    highlight: "Creator Economy",
    subtitle: "Whether you are a brand looking to scale or a creator looking to monetize, we have the tools tailored for your success.",
    brandItems: [
      { icon: 'campaign', title: "Campaign Management", desc: "Streamline your workflow from outreach to payment." },
      { icon: 'group', title: "Creator Discovery", desc: "Find vetted talent using our advanced filters." },
      { icon: 'analytics', title: "Analytics Dashboard", desc: "Measure real ROI and track campaign performance." }
    ],
    creatorItems: [
      { icon: 'payments', title: "Direct Earnings", desc: "Get paid directly for your content through our secure Escrow system." },
      { icon: 'handshake', title: "Exclusive Brand Deals", desc: "Gain access to premium global and local brands." },
      { icon: 'trending_up', title: "Growth Accelerator", desc: "Access deep audience insights and professional tools." }
    ]
  },
  stats: [
    { value: "150+", label: "Active Brands" },
    { value: "2.4k", label: "Verified Creators" },
    { value: "54", label: "Countries" },
    { value: "$12M", label: "Paid Out" }
  ],
  finalCTA: {
    title: "Ready to",
    highlight: "Amplify?",
    subtitle: "Join Africa's leading creator network today.",
    buttonText: "Get Started"
  }
};

export const ThemeContext = React.createContext<any>(null);

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('landing');
  const [isDark, setIsDark] = useState(true);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState('');
  const [userRole, setUserRole] = useState<'creator' | 'brand' | 'admin'>('creator');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('dashboard');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [profileExt, setProfileExt] = useState<any>({});
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  
  const [branding, setBranding] = useState<BrandingConfig>({
    primaryColor: '#75162D',
    bgDark: '#0A0608',
    accentColor: '#F2D900'
  });
  
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/admin') {
      setView('adminLogin');
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/user', { credentials: 'include' });
        if (response.ok) {
          const user = await response.json();
          setAuthUser(user);
          if (user) {
            setUserName(user.firstName || user.email?.split('@')[0] || 'User');
            setUserAvatar(user.profileImageUrl || '');
            
            const pendingAdminCode = sessionStorage.getItem('pending_admin_code');
            const pendingAdminName = sessionStorage.getItem('pending_admin_name');
            
            if (pendingAdminCode) {
              sessionStorage.removeItem('pending_admin_code');
              sessionStorage.removeItem('pending_admin_name');
              
              try {
                const createResponse = await fetch('/api/profiles', {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fullName: pendingAdminName || user.firstName || 'Admin',
                    handle: `@admin_${Date.now()}`,
                    avatarUrl: user.profileImageUrl || 'https://ui-avatars.com/api/?name=Admin&background=7e1122&color=fff',
                    location: 'Global',
                    bio: 'Platform Administrator',
                    role: 'admin',
                    extendedData: { isAdmin: true },
                    onboarded: true,
                    adminCode: pendingAdminCode
                  })
                });
                
                if (createResponse.ok) {
                  setUserRole('admin');
                  setProfileExt({ isAdmin: true });
                  setView('admin');
                  window.history.replaceState({}, '', '/');
                  return;
                }
              } catch (err) {
                console.error('Failed to create admin profile:', err);
              }
            }
            
            const profileResponse = await fetch('/api/my/profile', { credentials: 'include' });
            const urlParams = new URLSearchParams(window.location.search);
            const justAuthenticated = sessionStorage.getItem('just_authenticated') === 'true' || urlParams.get('auth') === 'success';
            sessionStorage.removeItem('just_authenticated');
            if (urlParams.get('auth')) {
              window.history.replaceState({}, '', '/');
            }
            
            if (profileResponse.ok) {
              const profile = await profileResponse.json();
              setUserRole(profile?.role || 'creator');
              setProfileExt(profile?.extendedData || {});
              
              if (profile?.role === 'brand') {
                setIsDark(false);
              } else {
                setIsDark(true);
              }
              
              if (profile && profile.onboarded) {
                if (profile.role === 'admin') {
                  setView('admin');
                } else if (justAuthenticated) {
                  setView('dashboard');
                }
              } else if (justAuthenticated) {
                setView('onboarding');
              }
            } else if (justAuthenticated) {
              setView('onboarding');
            }
          }
        }
      } catch (error) {
        console.log('Not authenticated');
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  // Theme Side Effect
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // CSS Variables Branding Side Effect
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', branding.primaryColor);
    root.style.setProperty('--bg-dark', branding.bgDark);
    root.style.setProperty('--accent-color', branding.accentColor);
  }, [branding]);

  const updateBranding = useCallback((config: Partial<BrandingConfig>) => {
    setBranding(prev => ({ ...prev, ...config }));
  }, []);

  const updateSiteContent = useCallback((content: Partial<SiteContent>) => {
    setSiteContent(prev => ({ ...prev, ...content }));
  }, []);

  const logout = useCallback(() => {
    window.location.href = '/api/logout';
  }, []);

  const contextValue = useMemo(() => ({
    isDark, 
    setIsDark,
    toggleTheme, 
    view,
    setView,
    userName,
    setUserName,
    userAvatar,
    setUserAvatar,
    userRole,
    setUserRole,
    dashboardTab,
    setDashboardTab,
    authMode,
    setAuthMode,
    profileExt,
    setProfileExt,
    logout,
    selectedProfileId,
    setSelectedProfileId,
    selectedCourse,
    setSelectedCourse,
    selectedLesson,
    setSelectedLesson,
    branding,
    updateBranding,
    siteContent,
    updateSiteContent,
    authUser,
    authLoading,
    isAuthenticated: !!authUser
  }), [
    isDark, toggleTheme, view, userName, userAvatar, userRole, dashboardTab, 
    profileExt, logout, selectedProfileId, selectedCourse, selectedLesson, branding, updateBranding, 
    siteContent, updateSiteContent, authUser, authLoading
  ]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <div 
        className={`min-h-screen relative flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-white selection:bg-maroon-900 selection:text-white transition-colors duration-500 overflow-x-hidden`}
      >
        <ParallaxBackground className="z-0" />
        <div className="relative z-20 flex flex-col min-h-screen">
          {view === 'landing' && (
            <>
              <Navbar />
              <main className="flex-grow">
                <Hero />
                <div className="flex flex-col items-center">
                  <BrandStrip />
                  <div id="features"><Features /></div>
                  <StatsSection />
                  <section className="container mx-auto px-6 py-12 flex justify-center">
                    <div className="w-full max-w-6xl">
                      <CreatorSearchAI />
                    </div>
                  </section>
                  <CreatorsGrid />
                  <section className="container mx-auto px-6 py-12 flex flex-col items-center">
                     <div className="w-full max-w-6xl">
                       <div className="flex flex-col items-center text-center mb-10">
                         <h2 className="text-3xl md:text-5xl font-bold mb-4">Market <span style={{ color: branding.primaryColor }}>Pulse</span></h2>
                         <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl">Real-time glimpse into active campaigns happening across the network.</p>
                       </div>
                       <ActiveCampaignsTable />
                     </div>
                  </section>
                  <FinalCTA />
                </div>
              </main>
              <Footer />
            </>
          )}
          {view === 'creators' && <PageTransition key="creators"><ForCreatorsPage /></PageTransition>}
          {view === 'academy' && <PageTransition key="academy"><CreatorAcademy /></PageTransition>}
          {view === 'adminLogin' && <PageTransition key="adminLogin"><AdminLoginPage /></PageTransition>}
          {view === 'onboarding' && authUser && <PageTransition key="onboarding"><OnboardingPage /></PageTransition>}
          {view === 'onboarding' && !authUser && !authLoading && <PageTransition key="onboarding-auth"><AuthPage /></PageTransition>}
          {view === 'dashboard' && <PageTransition key="dashboard"><DashboardPage /></PageTransition>}
          {view === 'admin' && <PageTransition key="admin"><AdminDashboard /></PageTransition>}
          {view === 'auth' && <PageTransition key="auth"><AuthPage /></PageTransition>}
          {view === 'discovery' && <PageTransition key="discovery"><DiscoveryPage /></PageTransition>}
          {view === 'profile' && <PageTransition key="profile"><CreatorProfileView /></PageTransition>}
          {view === 'course-detail' && selectedCourse && <PageTransition key="course-detail"><CourseDetail courseId={selectedCourse} /></PageTransition>}
          {view === 'lesson' && selectedLesson && selectedCourse && <PageTransition key="lesson"><LessonViewer lessonId={selectedLesson} courseId={selectedCourse} /></PageTransition>}
        </div>
      </div>
    </ThemeContext.Provider>
  );
};

export default App;
