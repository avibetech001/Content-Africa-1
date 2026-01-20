import React, { useContext, useState, useEffect, useCallback } from 'react';
import { ThemeContext, DashboardTab } from '../App';

const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

interface NavItemProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative w-full ${
      active 
        ? 'bg-gradient-to-r from-primary/15 to-transparent text-primary dark:text-white font-bold' 
        : 'text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
    }`}
  >
    {active && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full"></div>
    )}
    <span className={`material-symbols-outlined transition-colors ${active ? 'text-primary' : 'group-hover:text-primary'}`}>{icon}</span>
    <span className="text-sm font-medium">{label}</span>
    {badge && (
      <span className="ml-auto bg-primary/20 border border-primary/30 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md shadow-[0_0_10px_rgba(158,28,49,0.2)]">
        {badge}
      </span>
    )}
  </button>
);

export const DashboardPage: React.FC = () => {
  const { 
    logout, userName, setUserName, userAvatar, setUserAvatar, userRole, 
    dashboardTab, setDashboardTab, setView, toggleTheme, isDark, authUser, profileExt
  } = useContext(ThemeContext);
  
  const [resendingActivation, setResendingActivation] = useState(false);
  const [activationMessage, setActivationMessage] = useState('');
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [proposals, setProposals] = useState<any[]>([]);
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [showAddPortfolio, setShowAddPortfolio] = useState(false);
  const [newPortfolioItem, setNewPortfolioItem] = useState({ title: '', description: '', link: '', type: 'video', imageUrl: '' });
  const [savingPortfolio, setSavingPortfolio] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<any>({ totalReach: 0, engagementRate: '0', activeCollabs: 0, totalEarnings: 0 });
  const [loadingStats, setLoadingStats] = useState(true);
  const [myCampaigns, setMyCampaigns] = useState<any[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [availableCampaigns, setAvailableCampaigns] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [conversationMessages, setConversationMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [earningsData, setEarningsData] = useState<any>({ totalEarned: 0, pendingAmount: 0, paymentHistory: [], monthlyEarnings: [] });
  const [loadingEarnings, setLoadingEarnings] = useState(false);
  const [paymentTab, setPaymentTab] = useState<'invoices' | 'history' | 'settings'>('invoices');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [marketplaceCampaigns, setMarketplaceCampaigns] = useState<any[]>([]);
  const [loadingMarketplace, setLoadingMarketplace] = useState(false);
  const [marketplaceError, setMarketplaceError] = useState<string | null>(null);
  const [selectedNiche, setSelectedNiche] = useState<string>('all');
  const [applyingToCampaign, setApplyingToCampaign] = useState<string | null>(null);
  const [applicationPitch, setApplicationPitch] = useState('');
  const [applicationRate, setApplicationRate] = useState('');
  const [profileData, setProfileData] = useState<any>({
    fullName: userName,
    handle: "@" + userName.toLowerCase(),
    avatarUrl: userAvatar,
    email: "",
    bio: "",
    location: "Nigeria",
    languages: "English",
    specialization: "influencer"
  });
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [creatingCampaign, setCreatingCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    description: '',
    budget: '',
    requirements: '',
    niche: 'lifestyle',
    deadline: '',
    deliverables: '',
    targetAudience: '',
    campaignType: 'remote' as 'remote' | 'in-person' | 'hybrid'
  });
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null);
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [loadingMyCourses, setLoadingMyCourses] = useState(false);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    image: '',
    duration: '',
    level: 'Beginner',
    category: '',
    lessons: '1'
  });

  // Services state
  const [myServices, setMyServices] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [showCreateService, setShowCreateService] = useState(false);
  const [creatingService, setCreatingService] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [newService, setNewService] = useState({
    title: '', description: '', category: 'content_creation', price: '',
    currency: 'USD', deliveryTime: '', revisions: '1', requirements: '', status: 'draft'
  });

  // Orders state
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Withdraw state
  const [myWithdrawals, setMyWithdrawals] = useState<any[]>([]);
  const [loadingWithdrawals, setLoadingWithdrawals] = useState(false);
  const [balanceData, setBalanceData] = useState<any>({ availableBalance: 0, totalEarned: 0, totalWithdrawn: 0, pendingWithdrawals: 0 });
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('bank_transfer');
  const [processingWithdraw, setProcessingWithdraw] = useState(false);

  // Transactions state
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Support tickets state
  const [myTickets, setMyTickets] = useState<any[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: '', description: '', category: 'general', priority: 'medium' });
  const [ticketReply, setTicketReply] = useState('');
  const [creatingTicket, setCreatingTicket] = useState(false);

  // Enhanced stats
  const [enhancedStats, setEnhancedStats] = useState<any>(null);

  // Profile edit modal state
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<any>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profilePlatforms, setProfilePlatforms] = useState<Record<string, any>>({});
  const [profilePortfolio, setProfilePortfolio] = useState<any[]>([]);

  const isBrand = userRole === 'brand';

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch('/api/my/profile', { credentials: 'include' });
        if (response.ok) {
          const profile = await response.json();
          if (profile) {
            setProfileData({
              fullName: profile.fullName || profile.full_name || "",
              handle: profile.handle || "",
              avatarUrl: profile.avatarUrl || profile.avatar_url || userAvatar,
              email: profile.email || "",
              bio: profile.bio || "",
              location: profile.location || "Nigeria",
              languages: profile.languages || "English",
              specialization: profile.specialization || (isBrand ? "brand" : "influencer")
            });
            const ext = profile.extendedData || profile.extended_data || {};
            if (ext.platforms) {
              setProfilePlatforms(ext.platforms);
            }
            if (ext.portfolio) {
              setProfilePortfolio(ext.portfolio);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    };
    loadProfile();
  }, [userName, userAvatar, isBrand]);

  useEffect(() => {
    const loadDashboardStats = async () => {
      setLoadingStats(true);
      try {
        const response = await fetch('/api/my/dashboard-stats', { credentials: 'include' });
        if (response.ok) {
          const stats = await response.json();
          setDashboardStats(stats);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoadingStats(false);
      }
    };
    if (dashboardTab === 'dashboard') {
      loadDashboardStats();
    }
  }, [dashboardTab]);

  useEffect(() => {
    const loadCampaigns = async () => {
      setLoadingCampaigns(true);
      try {
        const [myRes, availableRes] = await Promise.all([
          fetch('/api/my/campaigns', { credentials: 'include' }),
          fetch('/api/campaigns', { credentials: 'include' })
        ]);
        if (myRes.ok) setMyCampaigns(await myRes.json());
        if (availableRes.ok) setAvailableCampaigns(await availableRes.json());
      } catch (err) {
        console.error('Failed to load campaigns:', err);
      } finally {
        setLoadingCampaigns(false);
      }
    };
    if (dashboardTab === 'campaigns') {
      loadCampaigns();
    }
  }, [dashboardTab]);

  useEffect(() => {
    const loadConversations = async () => {
      setLoadingConversations(true);
      try {
        const response = await fetch('/api/my/conversations', { credentials: 'include' });
        if (response.ok) {
          setConversations(await response.json());
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoadingConversations(false);
      }
    };
    if (dashboardTab === 'messages') {
      loadConversations();
    }
  }, [dashboardTab]);

  useEffect(() => {
    const loadEarnings = async () => {
      setLoadingEarnings(true);
      try {
        const response = await fetch('/api/my/earnings-summary', { credentials: 'include' });
        if (response.ok) {
          setEarningsData(await response.json());
        }
      } catch (err) {
        console.error('Failed to load earnings:', err);
      } finally {
        setLoadingEarnings(false);
      }
    };
    if (dashboardTab === 'payments') {
      loadEarnings();
    }
  }, [dashboardTab]);

  useEffect(() => {
    const loadMarketplace = async () => {
      setLoadingMarketplace(true);
      setMarketplaceError(null);
      try {
        const response = await fetch('/api/marketplace/campaigns', { credentials: 'include' });
        if (response.ok) {
          setMarketplaceCampaigns(await response.json());
        } else {
          const error = await response.json();
          setMarketplaceError(error.message || 'Failed to load marketplace');
        }
      } catch (err) {
        console.error('Failed to load marketplace:', err);
        setMarketplaceError('Failed to load marketplace campaigns');
      } finally {
        setLoadingMarketplace(false);
      }
    };
    if (dashboardTab === 'marketplace') {
      loadMarketplace();
    }
  }, [dashboardTab]);

  useEffect(() => {
    const loadMyCourses = async () => {
      setLoadingMyCourses(true);
      try {
        const response = await fetch('/api/my/courses', { credentials: 'include' });
        if (response.ok) {
          setMyCourses(await response.json());
        }
      } catch (err) {
        console.error('Failed to load my courses:', err);
      } finally {
        setLoadingMyCourses(false);
      }
    };
    if (dashboardTab === 'my_courses') {
      loadMyCourses();
    }
  }, [dashboardTab]);

  // Load services
  useEffect(() => {
    const loadServices = async () => {
      setLoadingServices(true);
      try {
        const response = await fetch('/api/my/services', { credentials: 'include' });
        if (response.ok) setMyServices(await response.json());
      } catch (err) { console.error('Failed to load services:', err); }
      finally { setLoadingServices(false); }
    };
    if (dashboardTab === 'services') loadServices();
  }, [dashboardTab]);

  // Load orders
  useEffect(() => {
    const loadOrders = async () => {
      setLoadingOrders(true);
      try {
        const response = await fetch('/api/my/orders', { credentials: 'include' });
        if (response.ok) setMyOrders(await response.json());
      } catch (err) { console.error('Failed to load orders:', err); }
      finally { setLoadingOrders(false); }
    };
    if (dashboardTab === 'orders') loadOrders();
  }, [dashboardTab]);

  // Load withdrawals and balance
  useEffect(() => {
    const loadWithdrawData = async () => {
      setLoadingWithdrawals(true);
      try {
        const [wRes, bRes] = await Promise.all([
          fetch('/api/my/withdrawals', { credentials: 'include' }),
          fetch('/api/my/balance', { credentials: 'include' })
        ]);
        if (wRes.ok) setMyWithdrawals(await wRes.json());
        if (bRes.ok) setBalanceData(await bRes.json());
      } catch (err) { console.error('Failed to load withdrawal data:', err); }
      finally { setLoadingWithdrawals(false); }
    };
    if (dashboardTab === 'withdraw') loadWithdrawData();
  }, [dashboardTab]);

  // Load transactions
  useEffect(() => {
    const loadTransactions = async () => {
      setLoadingTransactions(true);
      try {
        const response = await fetch('/api/my/transactions', { credentials: 'include' });
        if (response.ok) setTransactions(await response.json());
      } catch (err) { console.error('Failed to load transactions:', err); }
      finally { setLoadingTransactions(false); }
    };
    if (dashboardTab === 'transactions') loadTransactions();
  }, [dashboardTab]);

  // Load support tickets
  useEffect(() => {
    const loadTickets = async () => {
      setLoadingTickets(true);
      try {
        const response = await fetch('/api/my/tickets', { credentials: 'include' });
        if (response.ok) setMyTickets(await response.json());
      } catch (err) { console.error('Failed to load tickets:', err); }
      finally { setLoadingTickets(false); }
    };
    if (dashboardTab === 'support') loadTickets();
  }, [dashboardTab]);

  // Load enhanced stats on dashboard
  useEffect(() => {
    const loadEnhancedStats = async () => {
      try {
        const response = await fetch('/api/my/enhanced-stats', { credentials: 'include' });
        if (response.ok) setEnhancedStats(await response.json());
      } catch (err) { console.error('Failed to load enhanced stats:', err); }
    };
    if (dashboardTab === 'dashboard') loadEnhancedStats();
  }, [dashboardTab]);

  // Service handlers
  const handleCreateService = async () => {
    if (!newService.title || !newService.price) {
      alert('Please provide a title and price'); return;
    }
    setCreatingService(true);
    try {
      const response = await fetch('/api/my/services', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      });
      if (response.ok) {
        const service = await response.json();
        setMyServices(prev => [service, ...prev]);
        setShowCreateService(false);
        setNewService({ title: '', description: '', category: 'content_creation', price: '', currency: 'USD', deliveryTime: '', revisions: '1', requirements: '', status: 'draft' });
      }
    } catch (err) { console.error('Failed to create service:', err); }
    finally { setCreatingService(false); }
  };

  const handleUpdateService = async () => {
    if (!editingService) return;
    try {
      const response = await fetch(`/api/my/services/${editingService.id}`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingService)
      });
      if (response.ok) {
        const updated = await response.json();
        setMyServices(prev => prev.map(s => s.id === updated.id ? updated : s));
        setEditingService(null);
        // Refetch to ensure data consistency
        const refreshRes = await fetch('/api/my/services', { credentials: 'include' });
        if (refreshRes.ok) setMyServices(await refreshRes.json());
      }
    } catch (err) { console.error('Failed to update service:', err); }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Delete this service?')) return;
    try {
      const response = await fetch(`/api/my/services/${serviceId}`, { method: 'DELETE', credentials: 'include' });
      if (response.ok) setMyServices(prev => prev.filter(s => s.id !== serviceId));
    } catch (err) { console.error('Failed to delete service:', err); }
  };

  // Withdrawal handler
  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      alert('Please enter a valid amount'); return;
    }
    if (parseFloat(withdrawAmount) > balanceData.availableBalance) {
      alert('Insufficient balance'); return;
    }
    setProcessingWithdraw(true);
    try {
      const response = await fetch('/api/my/withdrawals', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: withdrawAmount, paymentMethod: withdrawMethod })
      });
      if (response.ok) {
        const withdrawal = await response.json();
        setMyWithdrawals(prev => [withdrawal, ...prev]);
        setBalanceData((prev: any) => ({
          ...prev,
          availableBalance: prev.availableBalance - parseFloat(withdrawAmount),
          pendingWithdrawals: prev.pendingWithdrawals + parseFloat(withdrawAmount)
        }));
        setShowWithdrawModal(false);
        setWithdrawAmount('');
        alert('Withdrawal request submitted successfully!');
      }
    } catch (err) { console.error('Failed to submit withdrawal:', err); alert('Failed to submit withdrawal'); }
    finally { setProcessingWithdraw(false); }
  };

  // Ticket handlers
  const handleCreateTicket = async () => {
    if (!newTicket.subject || !newTicket.description) {
      alert('Please provide subject and description'); return;
    }
    setCreatingTicket(true);
    try {
      const response = await fetch('/api/my/tickets', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTicket)
      });
      if (response.ok) {
        const ticket = await response.json();
        setMyTickets(prev => [ticket, ...prev]);
        setShowNewTicket(false);
        setNewTicket({ subject: '', description: '', category: 'general', priority: 'medium' });
      }
    } catch (err) { console.error('Failed to create ticket:', err); }
    finally { setCreatingTicket(false); }
  };

  const loadTicketDetails = async (ticketId: string) => {
    try {
      const response = await fetch(`/api/my/tickets/${ticketId}`, { credentials: 'include' });
      if (response.ok) setSelectedTicket(await response.json());
    } catch (err) { console.error('Failed to load ticket:', err); }
  };

  const handleTicketReply = async () => {
    if (!selectedTicket || !ticketReply.trim()) return;
    try {
      const response = await fetch(`/api/my/tickets/${selectedTicket.id}/reply`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: ticketReply })
      });
      if (response.ok) {
        await loadTicketDetails(selectedTicket.id);
        setTicketReply('');
      }
    } catch (err) { console.error('Failed to reply to ticket:', err); }
  };

  const handleCreateCourse = async () => {
    if (!newCourse.title || !newCourse.description) {
      alert('Please provide a title and description for your course');
      return;
    }
    setCreatingCourse(true);
    try {
      const response = await fetch('/api/my/courses', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse)
      });
      if (response.ok) {
        const course = await response.json();
        setMyCourses(prev => [course, ...prev]);
        setShowCreateCourse(false);
        setNewCourse({ title: '', description: '', image: '', duration: '', level: 'Beginner', category: '', lessons: '1' });
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to create course');
      }
    } catch (err) {
      console.error('Failed to create course:', err);
      alert('Failed to create course. Please try again.');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      const response = await fetch(`/api/my/courses/${courseId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (response.ok) {
        setMyCourses(prev => prev.filter(c => c.id !== courseId));
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to delete course');
      }
    } catch (err) {
      console.error('Failed to delete course:', err);
    }
  };

  const loadConversationMessages = async (partnerId: string) => {
    try {
      const response = await fetch(`/api/messages/${partnerId}`, { credentials: 'include' });
      if (response.ok) {
        setConversationMessages(await response.json());
      }
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const [messageError, setMessageError] = useState<string | null>(null);
  const [messageWarning, setMessageWarning] = useState<string | null>(null);
  
  // Detect contact info in messages (using match instead of test to avoid lastIndex issues)
  const detectContactInfo = (text: string): { hasPhone: boolean; hasEmail: boolean } => {
    const phonePatterns = [
      /\+?\d{1,3}[-.\s]?\(?\d{2,3}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/,
      /\b0\d{9,10}\b/,
      /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/
    ];
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    
    const hasPhone = phonePatterns.some(pattern => pattern.test(text));
    const hasEmail = emailPattern.test(text);
    return { hasPhone, hasEmail };
  };

  // Check message content when user types
  useEffect(() => {
    if (newMessage.trim()) {
      const { hasPhone, hasEmail } = detectContactInfo(newMessage);
      if (hasPhone || hasEmail) {
        setMessageWarning('For your safety, please keep all communications within Content Africa. Sharing contact information may put you at risk and violates our community guidelines.');
      } else {
        setMessageWarning(null);
      }
    } else {
      setMessageWarning(null);
    }
  }, [newMessage]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    setSendingMessage(true);
    setMessageError(null);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: selectedConversation.partnerId, content: newMessage })
      });
      if (response.ok) {
        const msg = await response.json();
        setConversationMessages(prev => [...prev, msg]);
        setNewMessage('');
      } else {
        const error = await response.json();
        if (error.reason) {
          setMessageError(error.reason + (error.hint ? ' ' + error.hint : ''));
        } else {
          setMessageError('We couldn\'t deliver your message right now. Please check your connection and try again.');
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setMessageError('Something went wrong while sending your message. Please try again in a moment.');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleApplyToCampaign = async (campaignId: string, pitch: string, rate: string) => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/apply`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pitch, proposedRate: rate })
      });
      if (response.ok) {
        const [myRes] = await Promise.all([fetch('/api/my/campaigns', { credentials: 'include' })]);
        if (myRes.ok) setMyCampaigns(await myRes.json());
      }
    } catch (err) {
      console.error('Failed to apply to campaign:', err);
    }
  };

  const fetchProposals = useCallback(async () => {
    setLoadingProposals(true);
    try {
      const endpoint = isBrand ? '/api/my/proposals/sent' : '/api/my/proposals/received';
      const response = await fetch(endpoint, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setProposals(data);
      }
    } catch (err) {
      console.error('Failed to fetch proposals:', err);
    } finally {
      setLoadingProposals(false);
    }
  }, [isBrand]);

  useEffect(() => {
    if (dashboardTab === 'proposals') {
      fetchProposals();
    }
  }, [dashboardTab, fetchProposals]);

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        const response = await fetch('/api/my/profile', { credentials: 'include' });
        if (response.ok) {
          const profile = await response.json();
          if (profile?.extendedData?.portfolioItems) {
            setPortfolioItems(profile.extendedData.portfolioItems);
          }
        }
      } catch (err) {
        console.error('Failed to load portfolio:', err);
      }
    };
    if (dashboardTab === 'portfolio') {
      loadPortfolio();
    }
  }, [dashboardTab]);

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) return;
    setDeletingCampaignId(campaignId);
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (response.ok) {
        setMyCampaigns(prev => prev.filter(c => c.id !== campaignId));
      }
    } catch (error) {
      console.error('Failed to delete campaign:', error);
    } finally {
      setDeletingCampaignId(null);
    }
  };

  const handleCreateCampaign = async () => {
    if (!newCampaign.title || !newCampaign.description) return;
    setCreatingCampaign(true);
    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newCampaign.title,
          description: newCampaign.description,
          budget: parseFloat(newCampaign.budget) || 0,
          requirements: newCampaign.requirements,
          niche: newCampaign.niche,
          deadline: newCampaign.deadline || null,
          deliverables: newCampaign.deliverables,
          targetAudience: newCampaign.targetAudience,
          campaignType: newCampaign.campaignType,
          status: 'active'
        })
      });
      
      if (response.ok) {
        setNewCampaign({
          title: '',
          description: '',
          budget: '',
          requirements: '',
          niche: 'lifestyle',
          deadline: '',
          deliverables: '',
          targetAudience: '',
          campaignType: 'remote'
        });
        setShowCreateCampaign(false);
        setDashboardTab('campaigns');
        const campaignsRes = await fetch('/api/my/campaigns', { credentials: 'include' });
        if (campaignsRes.ok) setMyCampaigns(await campaignsRes.json());
      } else {
        throw new Error('Failed to create campaign');
      }
    } catch (err) {
      console.error('Failed to create campaign:', err);
      alert('Failed to create campaign. Please try again.');
    } finally {
      setCreatingCampaign(false);
    }
  };

  const handleAddPortfolioItem = async () => {
    if (!newPortfolioItem.title) return;
    setSavingPortfolio(true);
    try {
      const profileResponse = await fetch('/api/my/profile', { credentials: 'include' });
      if (!profileResponse.ok) throw new Error('Failed to load profile');
      
      const profile = await profileResponse.json();
      const currentItems = profile?.extendedData?.portfolioItems || [];
      const updatedItems = [...currentItems, { ...newPortfolioItem, id: Date.now().toString() }];
      
      const updateResponse = await fetch(`/api/profiles/${profile.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          extendedData: { ...profile.extendedData, portfolioItems: updatedItems }
        })
      });
      
      if (updateResponse.ok) {
        setPortfolioItems(updatedItems);
        setNewPortfolioItem({ title: '', description: '', link: '', type: 'video', imageUrl: '' });
        setShowAddPortfolio(false);
      }
    } catch (err) {
      console.error('Failed to add portfolio item:', err);
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleDeletePortfolioItem = async (itemId: string) => {
    try {
      const profileResponse = await fetch('/api/my/profile', { credentials: 'include' });
      if (!profileResponse.ok) throw new Error('Failed to load profile');
      
      const profile = await profileResponse.json();
      const updatedItems = portfolioItems.filter((item: any) => item.id !== itemId);
      
      const updateResponse = await fetch(`/api/profiles/${profile.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          extendedData: { ...profile.extendedData, portfolioItems: updatedItems }
        })
      });
      
      if (updateResponse.ok) {
        setPortfolioItems(updatedItems);
      }
    } catch (err) {
      console.error('Failed to delete portfolio item:', err);
    }
  };

  const handleRespondToProposal = async (proposalId: string, status: string) => {
    try {
      const response = await fetch(`/api/proposals/${proposalId}/respond`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        fetchProposals();
      }
    } catch (err) {
      console.error('Failed to respond to proposal:', err);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: profileData.fullName,
          handle: profileData.handle,
          avatarUrl: profileData.avatarUrl,
          email: profileData.email,
          bio: profileData.bio,
          location: profileData.location,
          languages: profileData.languages,
          specialization: profileData.specialization,
          role: userRole
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save profile');
      }
      
      setUserName(profileData.fullName.split(' ')[0]);
      setUserAvatar(profileData.avatarUrl);
      setDashboardTab('dashboard');
    } catch (err: any) {
      console.error('Save failed:', err);
      alert('Failed to save profile: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const openEditProfile = () => {
    setEditProfileData({
      ...profileData,
      platforms: { ...profilePlatforms },
      portfolio: [...profilePortfolio]
    });
    setShowEditProfile(true);
  };

  const handleSaveExtendedProfile = async () => {
    setSavingProfile(true);
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: editProfileData.fullName,
          handle: editProfileData.handle,
          avatarUrl: editProfileData.avatarUrl,
          email: editProfileData.email,
          bio: editProfileData.bio,
          location: editProfileData.location,
          languages: editProfileData.languages,
          specialization: editProfileData.specialization,
          role: userRole,
          extendedData: {
            platforms: editProfileData.platforms || {},
            portfolio: editProfileData.portfolio || []
          }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save profile');
      }
      
      setProfileData({
        fullName: editProfileData.fullName,
        handle: editProfileData.handle,
        avatarUrl: editProfileData.avatarUrl,
        email: editProfileData.email,
        bio: editProfileData.bio,
        location: editProfileData.location,
        languages: editProfileData.languages,
        specialization: editProfileData.specialization
      });
      setProfilePlatforms(editProfileData.platforms || {});
      setProfilePortfolio(editProfileData.portfolio || []);
      setUserName(editProfileData.fullName?.split(' ')[0] || userName);
      setUserAvatar(editProfileData.avatarUrl || userAvatar);
      setShowEditProfile(false);
    } catch (err: any) {
      console.error('Save failed:', err);
      alert('Failed to save profile: ' + (err.message || 'Unknown error'));
    } finally {
      setSavingProfile(false);
    }
  };

  const calculateProfileScore = () => {
    let score = 0;
    if (profileData.fullName) score += 15;
    if (profileData.avatarUrl && profileData.avatarUrl !== '/default-avatar.png') score += 15;
    if (Object.keys(profilePlatforms).length > 0) score += 25;
    if (profilePortfolio.length > 0) score += 20;
    if (profileData.bio) score += 15;
    if (profileData.location) score += 10;
    return score;
  };

  const getTotalFollowers = () => {
    let total = 0;
    Object.values(profilePlatforms).forEach((p: any) => {
      total += parseInt(p.followers || '0');
    });
    return total;
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
    if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
    return count.toString();
  };

  const renderContent = () => {
    if (dashboardTab === 'proposals') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isBrand ? 'Sent Proposals' : 'Received Proposals'}
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">
                {isBrand ? 'Track proposals you\'ve sent to creators' : 'Review and respond to brand proposals'}
              </p>
            </div>
            {isBrand && (
              <button 
                onClick={() => setView('discovery')}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">person_search</span>
                Find Creators
              </button>
            )}
          </div>

          {loadingProposals ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : proposals.length === 0 ? (
            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-12 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">description</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Proposals Yet</h3>
              <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto">
                {isBrand 
                  ? "You haven't sent any proposals yet. Browse creators and send your first proposal!" 
                  : "You haven't received any proposals yet. Make sure your profile is complete and verified to attract brands."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {proposals.map((proposal: any) => (
                <div key={proposal.id} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-6 hover:border-primary/30 transition-all">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{proposal.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          proposal.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                          proposal.status === 'accepted' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                          proposal.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                          'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                        }`}>
                          {proposal.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-zinc-400 text-sm mb-3">{proposal.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-zinc-500">
                        {proposal.budget && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">payments</span>
                            ${proposal.budget}
                          </span>
                        )}
                        {proposal.timeline && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">schedule</span>
                            {proposal.timeline}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">calendar_today</span>
                          {new Date(proposal.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {!isBrand && proposal.status === 'pending' && (
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => handleRespondToProposal(proposal.id, 'accepted')}
                          className="px-4 py-2 bg-emerald-500 text-white rounded-lg font-bold text-sm hover:bg-emerald-600 transition-all"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => handleRespondToProposal(proposal.id, 'rejected')}
                          className="px-4 py-2 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 rounded-lg font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (dashboardTab === 'portfolio') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">My Portfolio</h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Showcase your best work to attract brands</p>
            </div>
            <button 
              onClick={() => setShowAddPortfolio(true)}
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Add Content
            </button>
          </div>

          {portfolioItems.length === 0 ? (
            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-12 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">collections</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Portfolio Items Yet</h3>
              <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto mb-6">
                Add your best work to showcase to potential brand partners. Include videos, photos, and content links.
              </p>
              <button 
                onClick={() => setShowAddPortfolio(true)}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Add Your First Content
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {portfolioItems.map((item: any) => (
                <div key={item.id} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden hover:border-primary/30 transition-all group">
                  <div className="aspect-video bg-slate-100 dark:bg-zinc-900 relative">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700">
                          {item.type === 'video' ? 'play_circle' : item.type === 'photo' ? 'image' : 'link'}
                        </span>
                      </div>
                    )}
                    <button 
                      onClick={() => handleDeletePortfolioItem(item.id)}
                      className="absolute top-2 right-2 size-8 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center hover:bg-red-600"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">{item.title}</h4>
                    {item.description && (
                      <p className="text-slate-500 dark:text-zinc-400 text-sm mb-2 line-clamp-2">{item.description}</p>
                    )}
                    {item.link && (
                      <a 
                        href={item.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">open_in_new</span>
                        View Content
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {showAddPortfolio && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white dark:bg-[#141414] rounded-2xl w-full max-w-md border border-slate-200 dark:border-white/10 shadow-2xl">
                <div className="p-6 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add Portfolio Item</h3>
                  <button onClick={() => setShowAddPortfolio(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Title *</label>
                    <input
                      type="text"
                      value={newPortfolioItem.title}
                      onChange={(e) => setNewPortfolioItem(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Summer Fashion Campaign"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Type</label>
                    <select
                      value={newPortfolioItem.type}
                      onChange={(e) => setNewPortfolioItem(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                    >
                      <option value="video">Video</option>
                      <option value="photo">Photo</option>
                      <option value="article">Article</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Content Link</label>
                    <input
                      type="url"
                      value={newPortfolioItem.link}
                      onChange={(e) => setNewPortfolioItem(prev => ({ ...prev, link: e.target.value }))}
                      placeholder="https://..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Image URL (optional)</label>
                    <input
                      type="url"
                      value={newPortfolioItem.imageUrl}
                      onChange={(e) => setNewPortfolioItem(prev => ({ ...prev, imageUrl: e.target.value }))}
                      placeholder="https://..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2">Description</label>
                    <textarea
                      rows={2}
                      value={newPortfolioItem.description}
                      onChange={(e) => setNewPortfolioItem(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief description..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary resize-none"
                    />
                  </div>
                </div>
                <div className="p-6 border-t border-slate-200 dark:border-white/5 flex gap-3">
                  <button
                    onClick={() => setShowAddPortfolio(false)}
                    className="flex-1 py-3 px-6 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPortfolioItem}
                    disabled={savingPortfolio || !newPortfolioItem.title}
                    className="flex-1 py-3 px-6 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {savingPortfolio ? 'Saving...' : 'Add Item'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (dashboardTab === 'analytics') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">monitoring</span>
                Performance Insights
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Analytics <span className="text-primary">Dashboard</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Track your performance, audience growth, and content metrics</p>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                <span className="material-symbols-outlined text-lg">calendar_month</span>
                Last 30 Days
                <span className="material-symbols-outlined text-[16px]">expand_more</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all">
                <span className="material-symbols-outlined text-lg">download</span>
                Export
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard label="Total Reach" value={formatNumber(dashboardStats.totalReach)} trend="+12%" trendUp icon="visibility" color="primary" />
            <StatCard label="Engagement Rate" value={`${dashboardStats.engagementRate}%`} trend="+2.3%" trendUp icon="favorite" color="rose" />
            <StatCard label="Profile Views" value={formatNumber(dashboardStats.profileViews || 0)} trend="+8%" trendUp icon="person" color="purple" />
            <StatCard label="Content Shares" value={formatNumber(dashboardStats.contentShares || 0)} trend="+15%" trendUp icon="share" color="orange" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Engagement Over Time</h3>
                  <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Weekly engagement trends</p>
                </div>
              </div>
              <div className="flex-1 min-h-[200px] relative">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                  {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-slate-200 dark:bg-white/5"></div>)}
                </div>
                <div className="w-full h-full relative z-10">
                  <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 478 150">
                    <defs>
                      <linearGradient id="analyticsGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor="#9e1c31" stopOpacity="0.4"></stop>
                        <stop offset="1" stopColor="#9e1c31" stopOpacity="0"></stop>
                      </linearGradient>
                    </defs>
                    <path d="M0 120 C60 100 120 80 180 60 C240 40 300 50 360 30 C420 10 450 20 478 15 V150 H0 Z" fill="url(#analyticsGradient)"></path>
                    <path d="M0 120 C60 100 120 80 180 60 C240 40 300 50 360 30 C420 10 450 20 478 15" stroke="#9e1c31" strokeWidth="3" strokeLinecap="round"></path>
                  </svg>
                </div>
                <div className="flex justify-between mt-4 text-xs font-semibold text-slate-400 dark:text-text-secondary uppercase tracking-wider">
                  <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Audience Demographics</h3>
                  <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Top audience locations</p>
                </div>
              </div>
              <div className="space-y-4 flex-1">
                {[
                  { country: 'Nigeria', pct: 45, flag: '🇳🇬' },
                  { country: 'Ghana', pct: 20, flag: '🇬🇭' },
                  { country: 'Kenya', pct: 15, flag: '🇰🇪' },
                  { country: 'South Africa', pct: 12, flag: '🇿🇦' },
                  { country: 'Other', pct: 8, flag: '🌍' }
                ].map(item => (
                  <div key={item.country} className="flex items-center gap-3">
                    <span className="text-xl">{item.flag}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-700 dark:text-white font-medium">{item.country}</span>
                        <span className="text-slate-500 dark:text-zinc-400">{item.pct}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-zinc-800 rounded-full h-2">
                        <div className="bg-primary rounded-full h-2 transition-all" style={{ width: `${item.pct}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8 bg-white dark:bg-surface-card/40 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Platform Performance</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { platform: 'Instagram', icon: '📸', followers: '--', growth: '--' },
                { platform: 'TikTok', icon: '🎵', followers: '--', growth: '--' },
                { platform: 'YouTube', icon: '▶️', followers: '--', growth: '--' }
              ].map(p => (
                <div key={p.platform} className="p-5 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-white/5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{p.icon}</span>
                    <span className="text-slate-900 dark:text-white font-bold">{p.platform}</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{p.followers}</div>
                  <div className="text-xs text-slate-500 dark:text-zinc-500">Followers • {p.growth} growth</div>
                </div>
              ))}
            </div>
            <p className="text-center text-slate-500 dark:text-zinc-500 text-sm mt-6">Connect your social accounts to see platform-specific analytics</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl p-6 sm:p-8 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Content Performance</h3>
              <div className="space-y-4">
                {[
                  { type: 'Videos', count: dashboardStats.videoCount || 0, engagement: '4.2%', icon: 'videocam', color: 'text-red-500' },
                  { type: 'Reels/Shorts', count: dashboardStats.reelsCount || 0, engagement: '6.8%', icon: 'slow_motion_video', color: 'text-purple-500' },
                  { type: 'Stories', count: dashboardStats.storiesCount || 0, engagement: '2.1%', icon: 'circles', color: 'text-orange-500' },
                  { type: 'Posts/Photos', count: dashboardStats.postsCount || 0, engagement: '3.5%', icon: 'photo_camera', color: 'text-blue-500' }
                ].map(item => (
                  <div key={item.type} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-3">
                      <span className={`material-symbols-outlined ${item.color}`}>{item.icon}</span>
                      <span className="text-slate-700 dark:text-zinc-300 font-medium">{item.type}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-slate-900 dark:text-white font-bold">{item.count}</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-full font-bold">{item.engagement} avg</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 sm:p-8 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Growth Milestones</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400">trending_up</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white font-medium">Follower Growth</p>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm">+{formatNumber(dashboardStats.followerGrowth || 0)} this month</p>
                  </div>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{dashboardStats.followerGrowthPercent || 0}%</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">workspace_premium</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white font-medium">Brand Collaborations</p>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm">{dashboardStats.activeCollabs || 0} active partnerships</p>
                  </div>
                  <span className="text-blue-600 dark:text-blue-400 font-bold">{dashboardStats.totalCollabs || 0} total</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-purple-600 dark:text-purple-400">payments</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white font-medium">Total Earnings</p>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm">From brand deals this year</p>
                  </div>
                  <span className="text-purple-600 dark:text-purple-400 font-bold">${dashboardStats.totalEarnings?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 sm:p-8 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Audience Age Distribution</h3>
              <div className="flex gap-2">
                <span className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold">All Platforms</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2 h-40">
              {[
                { age: '13-17', pct: 8 },
                { age: '18-24', pct: 35 },
                { age: '25-34', pct: 40 },
                { age: '35-44', pct: 12 },
                { age: '45-54', pct: 4 },
                { age: '55+', pct: 1 }
              ].map(item => (
                <div key={item.age} className="flex-1 flex flex-col items-center">
                  <span className="text-xs text-slate-600 dark:text-zinc-400 font-bold mb-2">{item.pct}%</span>
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-primary to-primary/60 transition-all hover:from-primary/80" style={{ height: `${item.pct * 3}px` }}></div>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500 mt-2 font-medium">{item.age}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (dashboardTab === 'campaigns') {
      // Brand Campaign Management View
      if (isBrand) {
        return (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Campaign <span className="text-primary">Management</span></h2>
                <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Create and manage your influencer marketing campaigns</p>
              </div>
              <button 
                onClick={() => setShowCreateCampaign(true)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Create Campaign
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard label="Total Campaigns" value={myCampaigns.length.toString()} icon="campaign" color="primary" />
              <StatCard label="Active" value={myCampaigns.filter(c => c.status === 'active').length.toString()} icon="play_circle" color="purple" />
              <StatCard label="Applications" value={myCampaigns.reduce((acc, c) => acc + (c.applicationsCount || 0), 0).toString()} icon="groups" color="orange" />
              <StatCard label="Total Budget" value={`$${formatNumber(myCampaigns.reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0))}`} icon="payments" color="rose" />
            </div>

            {loadingCampaigns ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
              </div>
            ) : myCampaigns.length === 0 ? (
              <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-12 text-center">
                <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">campaign</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Campaigns Yet</h3>
                <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto mb-6">
                  Create your first campaign to start connecting with talented creators across Africa.
                </p>
                <button 
                  onClick={() => setShowCreateCampaign(true)}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all"
                >
                  Create Your First Campaign
                </button>
              </div>
            ) : (
              <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
                <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Your Campaigns</h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold">All</button>
                    <button className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-zinc-400 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5">Active</button>
                    <button className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-zinc-400 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5">Completed</button>
                  </div>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {myCampaigns.map((campaign: any) => (
                    <div key={campaign.id} className="p-6 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                      <div className="flex flex-col lg:flex-row justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h4 className="text-lg font-bold text-slate-900 dark:text-white">{campaign.title}</h4>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              campaign.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                              campaign.status === 'completed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                              campaign.status === 'draft' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                              'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                            }`}>
                              {campaign.status}
                            </span>
                            {campaign.campaignType && (
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                                campaign.campaignType === 'in-person' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                                campaign.campaignType === 'hybrid' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                              }`}>
                                <span className="material-symbols-outlined text-xs">
                                  {campaign.campaignType === 'in-person' ? 'location_on' : campaign.campaignType === 'hybrid' ? 'sync_alt' : 'language'}
                                </span>
                                {campaign.campaignType}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600 dark:text-zinc-400 text-sm mb-3 line-clamp-2">{campaign.description}</p>
                          <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-zinc-500">
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">payments</span>
                              ${parseFloat(campaign.budget || 0).toLocaleString()} budget
                            </span>
                            {campaign.niche && (
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">category</span>
                                {campaign.niche}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">calendar_today</span>
                              Created {new Date(campaign.createdAt || campaign.created_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">group</span>
                              {campaign.applicationsCount || 0} applications
                            </span>
                          </div>
                        </div>
                        <div className="shrink-0 flex items-center gap-2">
                          <button className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-primary hover:bg-primary/10 transition-all" title="View Applications">
                            <span className="material-symbols-outlined">visibility</span>
                          </button>
                          <button className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-primary hover:bg-primary/10 transition-all" title="Edit">
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button 
                            onClick={() => handleDeleteCampaign(campaign.id)}
                            disabled={deletingCampaignId === campaign.id}
                            className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all disabled:opacity-50" 
                            title="Delete"
                          >
                            {deletingCampaignId === campaign.id ? (
                              <div className="w-5 h-5 border-2 border-red-300 border-t-red-500 rounded-full animate-spin"></div>
                            ) : (
                              <span className="material-symbols-outlined">delete</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }
      
      // Creator Campaigns View
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Campaigns</h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Browse and apply to brand campaigns</p>
            </div>
          </div>

          {loadingCampaigns ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {myCampaigns.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">My Applications</h3>
                  <div className="grid gap-4">
                    {myCampaigns.map((campaign: any) => (
                      <div key={campaign.applicationId} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-6 hover:border-primary/30 transition-all">
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-lg font-bold text-slate-900 dark:text-white">{campaign.title}</h4>
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                campaign.applicationStatus === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                                campaign.applicationStatus === 'accepted' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                                campaign.applicationStatus === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                                'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                              }`}>
                                {campaign.applicationStatus}
                              </span>
                            </div>
                            <p className="text-slate-600 dark:text-zinc-400 text-sm mb-3 line-clamp-2">{campaign.description}</p>
                            <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-zinc-500">
                              {campaign.budget && (
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">payments</span>
                                  ${campaign.budget} budget
                                </span>
                              )}
                              {campaign.platform && (
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">devices</span>
                                  {campaign.platform}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">calendar_today</span>
                                Applied {new Date(campaign.appliedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Available Campaigns</h3>
                {availableCampaigns.filter(c => c.status === 'active').length === 0 ? (
                  <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-12 text-center">
                    <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">campaign</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Active Campaigns</h3>
                    <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto">There are no active campaigns at the moment. Check back later for new opportunities!</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {availableCampaigns.filter(c => c.status === 'active').map((campaign: any) => (
                      <div key={campaign.id} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-6 hover:border-primary/30 transition-all">
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{campaign.title}</h4>
                            <p className="text-slate-600 dark:text-zinc-400 text-sm mb-3 line-clamp-2">{campaign.description}</p>
                            <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-zinc-500">
                              {campaign.budget && (
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">payments</span>
                                  ${campaign.budget} budget
                                </span>
                              )}
                              {campaign.platform && (
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">devices</span>
                                  {campaign.platform}
                                </span>
                              )}
                              {campaign.estimatedReach && (
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">visibility</span>
                                  {campaign.estimatedReach} reach
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0">
                            <button 
                              onClick={() => handleApplyToCampaign(campaign.id, '', '')}
                              className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all"
                            >
                              Apply Now
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      );
    }

    if (dashboardTab === 'messages') {
      return (
        <div className="space-y-6 animate-fade-in text-left h-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Messages</h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Communicate with brands and collaborators</p>
            </div>
          </div>

          <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden min-h-[500px] flex">
            <div className={`w-full md:w-80 border-r border-slate-200 dark:border-white/5 flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b border-slate-200 dark:border-white/5">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 text-[20px]">search</span>
                  <input 
                    type="text" 
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {loadingConversations ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-3 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                    <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3">chat</span>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm">No conversations yet</p>
                    <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Messages from brands will appear here</p>
                  </div>
                ) : (
                  conversations.map((conv: any) => (
                    <button
                      key={conv.partnerId}
                      onClick={() => { setSelectedConversation(conv); loadConversationMessages(conv.partnerId); }}
                      className={`w-full p-4 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-all border-b border-slate-100 dark:border-white/5 text-left ${
                        selectedConversation?.partnerId === conv.partnerId ? 'bg-slate-50 dark:bg-white/5' : ''
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img src={conv.partnerAvatar || `https://ui-avatars.com/api/?name=${conv.partnerName}&background=9e1c31&color=fff`} className="size-12 rounded-full object-cover" alt="" />
                        {conv.unreadCount > 0 && (
                          <div className="absolute -top-1 -right-1 size-5 bg-primary rounded-full flex items-center justify-center text-[10px] font-bold text-white">{conv.unreadCount}</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{conv.partnerName}</span>
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 shrink-0">{new Date(conv.lastMessageAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-500 dark:text-zinc-400 text-xs truncate">{conv.lastMessage}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className={`flex-1 flex flex-col ${selectedConversation ? 'flex' : 'hidden md:flex'}`}>
              {selectedConversation ? (
                <>
                  <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center gap-3">
                    <button onClick={() => setSelectedConversation(null)} className="md:hidden text-slate-500 dark:text-zinc-400">
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <img src={selectedConversation.partnerAvatar || `https://ui-avatars.com/api/?name=${selectedConversation.partnerName}&background=9e1c31&color=fff`} className="size-10 rounded-full object-cover" alt="" />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{selectedConversation.partnerName}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 capitalize">{selectedConversation.partnerRole}</p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {conversationMessages.map((msg: any) => (
                      <div key={msg.id} className={`flex ${msg.senderId === selectedConversation.partnerId ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                          msg.senderId === selectedConversation.partnerId 
                            ? 'bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-white' 
                            : 'bg-primary text-white'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-[10px] mt-1 ${msg.senderId === selectedConversation.partnerId ? 'text-slate-500 dark:text-zinc-500' : 'text-white/70'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t border-slate-200 dark:border-white/5">
                    {messageWarning && (
                      <div className="mb-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2">
                        <span className="material-symbols-outlined text-amber-500 text-lg shrink-0">shield</span>
                        <div>
                          <p className="text-amber-700 dark:text-amber-400 text-sm font-medium">{messageWarning}</p>
                        </div>
                      </div>
                    )}
                    {messageError && (
                      <div className="mb-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-start gap-2">
                        <span className="material-symbols-outlined text-red-500 text-lg shrink-0">warning</span>
                        <div>
                          <p className="text-red-700 dark:text-red-400 text-sm font-medium">{messageError}</p>
                          <button onClick={() => setMessageError(null)} className="text-red-500 text-xs font-medium hover:underline mt-1">Dismiss</button>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => { setNewMessage(e.target.value); setMessageError(null); }}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                      />
                      <button 
                        onClick={handleSendMessage}
                        disabled={sendingMessage || !newMessage.trim()}
                        className="px-5 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined">send</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4">forum</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Select a Conversation</h3>
                  <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-sm">Choose a conversation from the sidebar to start chatting</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (dashboardTab === 'payments') {
      const nextBillDate = new Date();
      nextBillDate.setDate(nextBillDate.getDate() + 30);
      
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">currency_exchange</span>
                Finance Dashboard
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Payments & <span className="text-primary">Billing</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Oversee invoices, manage payment methods, and track financial health across all campaigns.</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                <span className="material-symbols-outlined text-lg">download</span>
                <span className="hidden sm:inline">Statement</span>
              </button>
              <button className="flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all">
                <span className="material-symbols-outlined text-lg">add</span>
                <span className="hidden sm:inline">Add Payment Method</span>
              </button>
            </div>
          </div>

          {loadingEarnings ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="glass-card p-5 sm:p-6 rounded-xl sm:rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-primary/30 relative overflow-hidden">
                  <div className="absolute top-4 right-4 opacity-20">
                    <span className="material-symbols-outlined text-5xl text-primary">payments</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-text-secondary uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">account_balance_wallet</span>
                    Total Paid (YTD)
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">${earningsData.totalEarned.toLocaleString()}.00</h3>
                  <p className="text-emerald-600 dark:text-emerald-400 text-xs font-bold mt-2 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">trending_up</span>
                    +12% from last month
                  </p>
                </div>
                
                <div className="glass-card p-5 sm:p-6 rounded-xl sm:rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-orange-500/30 relative overflow-hidden">
                  <div className="absolute top-4 right-4 opacity-20">
                    <span className="material-symbols-outlined text-5xl text-orange-500">hourglass_top</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-text-secondary uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-orange-500">schedule</span>
                    Outstanding
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">${earningsData.pendingAmount.toLocaleString()}.00</h3>
                  <p className="text-orange-600 dark:text-orange-400 text-xs font-bold mt-2">
                    Due in 3 days
                  </p>
                </div>
                
                <div className="glass-card p-5 sm:p-6 rounded-xl sm:rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-purple-500/30 relative overflow-hidden">
                  <div className="absolute top-4 right-4 opacity-20">
                    <span className="material-symbols-outlined text-5xl text-purple-500">calendar_month</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-text-secondary uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-purple-500">event</span>
                    Next Bill Date
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {nextBillDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </h3>
                  <p className="text-slate-500 dark:text-zinc-400 text-xs font-medium mt-2">
                    Auto-pay enabled
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 glass-card rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 overflow-hidden">
                  <div className="border-b border-slate-200 dark:border-white/5">
                    <div className="flex gap-0">
                      <button 
                        onClick={() => setPaymentTab('invoices')}
                        className={`px-6 py-4 text-sm font-bold transition-all relative ${paymentTab === 'invoices' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-300'}`}
                      >
                        Invoices
                        {paymentTab === 'invoices' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
                      </button>
                      <button 
                        onClick={() => setPaymentTab('history')}
                        className={`px-6 py-4 text-sm font-bold transition-all relative ${paymentTab === 'history' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-300'}`}
                      >
                        Transaction History
                        {paymentTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
                      </button>
                      <button 
                        onClick={() => setPaymentTab('settings')}
                        className={`px-6 py-4 text-sm font-bold transition-all relative ${paymentTab === 'settings' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-300'}`}
                      >
                        Payment Settings
                        {paymentTab === 'settings' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                      <div className="flex-1 relative">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500">search</span>
                        <input
                          type="text"
                          placeholder="Search invoice ID, client or campaign..."
                          value={invoiceSearch}
                          onChange={(e) => setInvoiceSearch(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        <span className="material-symbols-outlined text-lg">tune</span>
                        Filter
                      </button>
                      <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        <span className="material-symbols-outlined text-lg">calendar_month</span>
                        This Month
                      </button>
                    </div>

                    {paymentTab === 'invoices' && (
                      <>
                        {earningsData.paymentHistory.length === 0 ? (
                          <div className="py-16 text-center">
                            <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">receipt_long</span>
                            <p className="text-slate-600 dark:text-zinc-400 font-medium">No invoices yet</p>
                            <p className="text-slate-400 dark:text-zinc-600 text-sm mt-1">Your invoices will appear here once you complete campaigns</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full text-left min-w-[600px]">
                              <thead>
                                <tr className="text-slate-500 dark:text-text-secondary text-[11px] uppercase tracking-wider">
                                  <th className="px-4 sm:px-6 py-3 font-bold">Invoice ID</th>
                                  <th className="px-4 sm:px-6 py-3 font-bold">Date</th>
                                  <th className="px-4 sm:px-6 py-3 font-bold">Campaign</th>
                                  <th className="px-4 sm:px-6 py-3 font-bold">Amount</th>
                                  <th className="px-4 sm:px-6 py-3 font-bold">Status</th>
                                  <th className="px-4 sm:px-6 py-3 font-bold">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
                                {earningsData.paymentHistory.map((payment: any, idx: number) => (
                                  <tr key={payment.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                    <td className="px-4 sm:px-6 py-4">
                                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-mono font-bold">
                                        INV-{String(1000 + idx).padStart(4, '0')}
                                      </span>
                                    </td>
                                    <td className="px-4 sm:px-6 py-4 text-slate-600 dark:text-zinc-400">{new Date(payment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                    <td className="px-4 sm:px-6 py-4">
                                      <div>
                                        <p className="text-slate-900 dark:text-white font-medium">Brand Campaign</p>
                                        <p className="text-slate-500 dark:text-zinc-500 text-xs">Content Creation</p>
                                      </div>
                                    </td>
                                    <td className="px-4 sm:px-6 py-4 text-slate-900 dark:text-white font-bold">${parseFloat(payment.amount || '0').toLocaleString()}</td>
                                    <td className="px-4 sm:px-6 py-4">
                                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                        payment.status === 'released' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                                        payment.status === 'pending' || payment.status === 'escrow' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                                        'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                                      }`}>
                                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                        {payment.status === 'released' ? 'Paid' : payment.status}
                                      </span>
                                    </td>
                                    <td className="px-4 sm:px-6 py-4">
                                      {payment.status === 'pending' ? (
                                        <button className="text-primary text-sm font-bold hover:underline">Pay Now</button>
                                      ) : (
                                        <button className="text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition-colors">
                                          <span className="material-symbols-outlined text-lg">download</span>
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </>
                    )}

                    {paymentTab === 'history' && (
                      <div className="py-16 text-center">
                        <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">history</span>
                        <p className="text-slate-600 dark:text-zinc-400 font-medium">Transaction History</p>
                        <p className="text-slate-400 dark:text-zinc-600 text-sm mt-1">Your complete transaction history will be shown here</p>
                      </div>
                    )}

                    {paymentTab === 'settings' && (
                      <div className="py-16 text-center">
                        <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">settings</span>
                        <p className="text-slate-600 dark:text-zinc-400 font-medium">Payment Settings</p>
                        <p className="text-slate-400 dark:text-zinc-600 text-sm mt-1">Configure your payment preferences and notifications</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="glass-card rounded-2xl p-5 sm:p-6 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
                    <div className="flex justify-between items-center mb-5">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Payment Methods</h3>
                      <button className="text-primary text-sm font-bold hover:underline">Manage</button>
                    </div>
                    
                    <div className="bg-gradient-to-br from-primary/90 to-primary rounded-xl p-5 relative overflow-hidden mb-4">
                      <div className="absolute top-3 right-3">
                        <svg className="h-8 w-auto text-white/80" viewBox="0 0 48 16" fill="currentColor">
                          <text x="0" y="12" fontSize="12" fontWeight="bold" fontFamily="Arial">VISA</text>
                        </svg>
                      </div>
                      <div className="flex items-center gap-2 mt-6 mb-3">
                        <span className="material-symbols-outlined text-white/80 text-lg">contactless</span>
                      </div>
                      <p className="text-white/60 text-xs tracking-[0.3em] mb-1">**** **** **** 4242</p>
                      <div className="flex justify-between items-end mt-4">
                        <div>
                          <p className="text-white/50 text-[10px] uppercase">Card Holder</p>
                          <p className="text-white text-xs font-medium">{profileData.fullName.toUpperCase()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white/50 text-[10px] uppercase">Expires</p>
                          <p className="text-white text-xs font-medium">09/25</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-white/5 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-lg">mail</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-900 dark:text-white font-medium text-sm truncate">{profileData.email || 'email@contentafrica.com'}</p>
                        <p className="text-slate-500 dark:text-zinc-500 text-xs">PayPal</p>
                      </div>
                      <span className="material-symbols-outlined text-slate-400 dark:text-zinc-500">chevron_right</span>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-5 sm:p-6 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Billing Address</h3>
                      <button className="text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300">
                        <span className="material-symbols-outlined text-lg">edit</span>
                      </button>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-primary text-lg mt-0.5">location_on</span>
                      <div>
                        <p className="text-slate-900 dark:text-white font-medium text-sm">Content Africa Ltd.</p>
                        <p className="text-slate-500 dark:text-zinc-400 text-xs mt-1">
                          458 Cape Town City Centre<br />
                          Cape Town, 8001<br />
                          South Africa
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 py-3 text-slate-400 dark:text-zinc-500 text-xs">
                    <span className="material-symbols-outlined text-sm text-emerald-500">lock</span>
                    Secure Payments
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      );
    }

    if (dashboardTab === 'marketplace') {
      const niches = ['all', 'Fashion', 'Beauty', 'Tech', 'Lifestyle', 'Food', 'Travel', 'Fitness', 'Finance'];
      const filteredCampaigns = selectedNiche === 'all' 
        ? marketplaceCampaigns 
        : marketplaceCampaigns.filter(c => c.niche?.toLowerCase().includes(selectedNiche.toLowerCase()));

      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">storefront</span>
                Campaign Marketplace
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Find Your Next <span className="text-primary">Opportunity</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Browse campaign briefs from verified brands and apply to collaborate</p>
            </div>
          </div>

          {marketplaceError ? (
            <div className="p-8 text-center bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl">
              <span className="material-symbols-outlined text-4xl text-amber-500 mb-3 block">verified_user</span>
              <h3 className="text-lg font-bold text-amber-800 dark:text-amber-400 mb-2">Verification Required</h3>
              <p className="text-amber-700 dark:text-amber-300 text-sm">{marketplaceError}</p>
              <p className="text-amber-600 dark:text-amber-400 text-xs mt-2">Complete your profile and get verified to access the Campaign Marketplace</p>
            </div>
          ) : loadingMarketplace ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {niches.map(niche => (
                  <button
                    key={niche}
                    onClick={() => setSelectedNiche(niche)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedNiche === niche
                        ? 'bg-primary text-white'
                        : 'bg-white dark:bg-surface-card border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {niche === 'all' ? 'All Categories' : niche}
                  </button>
                ))}
              </div>

              {filteredCampaigns.length === 0 ? (
                <div className="py-16 text-center">
                  <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">campaign</span>
                  <p className="text-slate-600 dark:text-zinc-400 font-medium">No campaigns available</p>
                  <p className="text-slate-400 dark:text-zinc-600 text-sm mt-1">Check back later for new opportunities</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredCampaigns.map((campaign: any) => (
                    <div key={campaign.id} className="glass-card rounded-2xl p-6 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 hover:border-primary/40 transition-all group">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                            <span className="material-symbols-outlined text-primary">campaign</span>
                          </div>
                          <div>
                            <h3 className="text-slate-900 dark:text-white font-bold">{campaign.title}</h3>
                            <p className="text-slate-500 dark:text-zinc-500 text-xs">{campaign.brand?.fullName || 'Brand'}</p>
                          </div>
                        </div>
                        {campaign.hasApplied && (
                          <span className="px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">Applied</span>
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-zinc-400 text-sm mb-4 line-clamp-2">{campaign.description || 'Campaign details coming soon...'}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {campaign.niche && (
                          <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold">{campaign.niche}</span>
                        )}
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] font-bold">
                          ${campaign.budget?.toLocaleString() || '0'} Budget
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-white/5">
                        <span className="text-slate-400 dark:text-zinc-500 text-xs">
                          Deadline: {campaign.deadline ? new Date(campaign.deadline).toLocaleDateString() : 'Open'}
                        </span>
                        {campaign.hasApplied ? (
                          <button className="text-slate-400 dark:text-zinc-500 text-sm font-medium cursor-not-allowed">Applied</button>
                        ) : (
                          <button
                            onClick={() => setApplyingToCampaign(campaign.id)}
                            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-all"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {applyingToCampaign && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-surface-card rounded-2xl p-6 max-w-md w-full">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Apply to Campaign</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1 block">Your Pitch</label>
                    <textarea
                      value={applicationPitch}
                      onChange={(e) => setApplicationPitch(e.target.value)}
                      placeholder="Explain why you're a great fit for this campaign..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm resize-none h-32 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1 block">Proposed Rate ($)</label>
                    <input
                      type="text"
                      value={applicationRate}
                      onChange={(e) => setApplicationRate(e.target.value)}
                      placeholder="e.g., 500"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => { setApplyingToCampaign(null); setApplicationPitch(''); setApplicationRate(''); }}
                      className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        handleApplyToCampaign(applyingToCampaign, applicationPitch, applicationRate);
                        setApplyingToCampaign(null);
                        setApplicationPitch('');
                        setApplicationRate('');
                      }}
                      className="flex-1 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all"
                    >
                      Submit Application
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (dashboardTab === 'learning') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">school</span>
                Creator Academy
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Learn & <span className="text-primary">Earn</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Create courses, share your expertise, and earn money from your knowledge</p>
            </div>
            <button className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all">
              <span className="material-symbols-outlined text-lg">add</span>
              Create Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-primary/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-primary text-2xl">menu_book</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">0</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Published Courses</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-orange-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-orange-500 text-2xl">groups</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">0</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Total Students</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-emerald-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-emerald-500 text-2xl">payments</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">$0</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Course Earnings</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-primary text-4xl">lightbulb</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Start Teaching Today</h3>
              <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto mb-6">
                Share your expertise with aspiring creators. Create video courses, tutorials, and guides to help others succeed while earning passive income.
              </p>
              <div className="flex flex-wrap gap-4 justify-center mb-8">
                <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-sm">
                  <span className="material-symbols-outlined text-emerald-500 text-lg">check_circle</span>
                  Set your own prices
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-sm">
                  <span className="material-symbols-outlined text-emerald-500 text-lg">check_circle</span>
                  Keep 85% of revenue
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-sm">
                  <span className="material-symbols-outlined text-emerald-500 text-lg">check_circle</span>
                  Monthly payouts
                </div>
              </div>
              <button className="px-8 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all">
                Create Your First Course
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Your Courses</h3>
            </div>
            <div className="p-12 text-center">
              <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">video_library</span>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">You haven't created any courses yet</p>
              <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Click "Create Course" to get started</p>
            </div>
          </div>
        </div>
      );
    }

    if (!isBrand && dashboardTab === 'my_courses') {
      const pendingCourses = myCourses.filter(c => c.status === 'pending');
      const approvedCourses = myCourses.filter(c => c.status === 'approved');
      const rejectedCourses = myCourses.filter(c => c.status === 'rejected');

      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">auto_stories</span>
                My Courses
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Share Your <span className="text-primary">Knowledge</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Create courses to teach other creators and share your expertise</p>
            </div>
            <button 
              onClick={() => setShowCreateCourse(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Create Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-amber-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-amber-500 text-2xl">pending</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{pendingCourses.length}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Pending Review</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-emerald-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-emerald-500 text-2xl">check_circle</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{approvedCourses.length}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Approved & Published</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-red-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-red-500 text-2xl">cancel</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{rejectedCourses.length}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Rejected</p>
            </div>
          </div>

          {loadingMyCourses ? (
            <div className="glass-card rounded-2xl p-12 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-slate-500 dark:text-zinc-400">Loading your courses...</p>
            </div>
          ) : myCourses.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="text-center py-12">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-primary text-4xl">school</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Create Your First Course</h3>
                <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto mb-6">
                  Share your expertise with fellow creators. Create educational content about content creation, social media growth, or your area of expertise.
                </p>
                <button 
                  onClick={() => setShowCreateCourse(true)}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all"
                >
                  Get Started
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="p-6 border-b border-slate-100 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Your Courses</h3>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {myCourses.map((course) => (
                  <div key={course.id} className="p-6 flex flex-col md:flex-row gap-4 items-start">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-slate-900 dark:text-white truncate">{course.title}</h4>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          course.status === 'approved' 
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            : course.status === 'rejected'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        }`}>
                          {course.status}
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-zinc-400 text-sm line-clamp-2 mb-3">{course.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-zinc-500">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">school</span>
                          {course.level}
                        </span>
                        {course.duration && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">schedule</span>
                            {course.duration}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">play_lesson</span>
                          {course.lessons} lessons
                        </span>
                        {course.category && (
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">category</span>
                            {course.category}
                          </span>
                        )}
                      </div>
                      {course.status === 'rejected' && course.rejectionReason && (
                        <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                          <p className="text-red-700 dark:text-red-400 text-xs">
                            <span className="font-bold">Rejection Reason:</span> {course.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {course.status !== 'approved' && (
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                          title="Delete course"
                        >
                          <span className="material-symbols-outlined text-xl">delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showCreateCourse && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-surface-card rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-100 dark:border-white/10">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Create New Course</h3>
                  <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">Your course will be reviewed by an admin before publishing</p>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Course Title *</label>
                    <input
                      type="text"
                      value={newCourse.title}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                      placeholder="e.g. Instagram Growth Masterclass"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Description *</label>
                    <textarea
                      value={newCourse.description}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white resize-none"
                      rows={3}
                      placeholder="What will students learn in this course?"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Level</label>
                      <select
                        value={newCourse.level}
                        onChange={(e) => setNewCourse(prev => ({ ...prev, level: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Number of Lessons</label>
                      <input
                        type="number"
                        min="1"
                        value={newCourse.lessons}
                        onChange={(e) => setNewCourse(prev => ({ ...prev, lessons: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Duration</label>
                      <input
                        type="text"
                        value={newCourse.duration}
                        onChange={(e) => setNewCourse(prev => ({ ...prev, duration: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                        placeholder="e.g. 2 hours"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Category</label>
                      <input
                        type="text"
                        value={newCourse.category}
                        onChange={(e) => setNewCourse(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                        placeholder="e.g. Social Media"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-6 border-t border-slate-100 dark:border-white/10 flex gap-3">
                  <button
                    onClick={() => { setShowCreateCourse(false); setNewCourse({ title: '', description: '', image: '', duration: '', level: 'Beginner', category: '', lessons: '1' }); }}
                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateCourse}
                    disabled={creatingCourse}
                    className="flex-1 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all disabled:opacity-50"
                  >
                    {creatingCourse ? 'Creating...' : 'Submit for Review'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Services tab for creators
    if (!isBrand && dashboardTab === 'services') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">My <span className="text-primary">Services</span></h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Manage the services you offer to brands</p>
            </div>
            <button onClick={() => setShowCreateService(true)} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all">
              <span className="material-symbols-outlined text-lg">add</span>Create Service
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-surface-card rounded-xl p-4 border border-slate-200 dark:border-white/10">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{myServices.length}</p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">Total Services</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-4 border border-slate-200 dark:border-white/10">
              <p className="text-2xl font-bold text-emerald-600">{myServices.filter(s => s.status === 'active').length}</p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">Active</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-4 border border-slate-200 dark:border-white/10">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{myServices.reduce((sum, s) => sum + parseInt(s.totalOrders || '0'), 0)}</p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">Total Orders</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-4 border border-slate-200 dark:border-white/10">
              <p className="text-2xl font-bold text-primary">${myServices.reduce((sum, s) => sum + parseFloat(s.totalEarnings || '0'), 0).toLocaleString()}</p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">Total Earnings</p>
            </div>
          </div>

          {loadingServices ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>
          ) : myServices.length === 0 ? (
            <div className="bg-white dark:bg-surface-card rounded-2xl p-12 text-center border border-slate-200 dark:border-white/10">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-600 mb-4 block">storefront</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No services yet</h3>
              <p className="text-slate-500 dark:text-zinc-400 mb-4">Create your first service to start receiving orders from brands</p>
              <button onClick={() => setShowCreateService(true)} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all">Create Your First Service</button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myServices.map((service) => (
                <div key={service.id} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${service.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : service.status === 'paused' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400'}`}>{service.status}</span>
                      <div className="flex gap-1">
                        <button onClick={() => setEditingService(service)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-400"><span className="material-symbols-outlined text-sm">edit</span></button>
                        <button onClick={() => handleDeleteService(service.id)} className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500"><span className="material-symbols-outlined text-sm">delete</span></button>
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">{service.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 mb-3 line-clamp-2">{service.description}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10">
                      <p className="text-lg font-bold text-primary">${parseFloat(service.price || '0').toLocaleString()}</p>
                      <p className="text-xs text-slate-400 dark:text-zinc-500">{service.deliveryTime || 'No deadline'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(showCreateService || editingService) && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-surface-card rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-white/10">
                <div className="p-6 border-b border-slate-100 dark:border-white/10">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{editingService ? 'Edit Service' : 'Create New Service'}</h3>
                </div>
                <div className="p-6 space-y-4">
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Title</label><input type="text" value={editingService?.title || newService.title} onChange={(e) => editingService ? setEditingService({...editingService, title: e.target.value}) : setNewService({...newService, title: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" placeholder="e.g., Instagram Reel Creation" /></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Description</label><textarea value={editingService?.description || newService.description} onChange={(e) => editingService ? setEditingService({...editingService, description: e.target.value}) : setNewService({...newService, description: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-24 resize-none" placeholder="Describe your service..." /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Price ($)</label><input type="number" value={editingService?.price || newService.price} onChange={(e) => editingService ? setEditingService({...editingService, price: e.target.value}) : setNewService({...newService, price: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Delivery Time</label><input type="text" value={editingService?.deliveryTime || newService.deliveryTime} onChange={(e) => editingService ? setEditingService({...editingService, deliveryTime: e.target.value}) : setNewService({...newService, deliveryTime: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" placeholder="e.g., 3 days" /></div>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Category</label><select value={editingService?.category || newService.category} onChange={(e) => editingService ? setEditingService({...editingService, category: e.target.value}) : setNewService({...newService, category: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"><option value="content_creation">Content Creation</option><option value="social_media">Social Media</option><option value="photography">Photography</option><option value="video">Video Production</option><option value="writing">Writing</option><option value="consulting">Consulting</option><option value="other">Other</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Status</label><select value={editingService?.status || newService.status} onChange={(e) => editingService ? setEditingService({...editingService, status: e.target.value}) : setNewService({...newService, status: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"><option value="draft">Draft</option><option value="active">Active</option><option value="paused">Paused</option></select></div>
                </div>
                <div className="p-6 border-t border-slate-100 dark:border-white/10 flex gap-3">
                  <button onClick={() => { setShowCreateService(false); setEditingService(null); setNewService({ title: '', description: '', category: 'content_creation', price: '', currency: 'USD', deliveryTime: '', revisions: '1', requirements: '', status: 'draft' }); }} className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold">Cancel</button>
                  <button onClick={editingService ? handleUpdateService : handleCreateService} disabled={creatingService} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-50">{creatingService ? 'Saving...' : editingService ? 'Update' : 'Create'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Orders tab for creators
    if (!isBrand && dashboardTab === 'orders') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">My <span className="text-primary">Orders</span></h2>
            <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Track orders from brands who hired your services</p>
          </div>

          {loadingOrders ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>
          ) : myOrders.length === 0 ? (
            <div className="bg-white dark:bg-surface-card rounded-2xl p-12 text-center border border-slate-200 dark:border-white/10">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-600 mb-4 block">shopping_bag</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No orders yet</h3>
              <p className="text-slate-500 dark:text-zinc-400">When brands order your services, they'll appear here</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-slate-100 dark:border-white/10"><th className="text-left p-4 text-sm font-semibold text-slate-500 dark:text-zinc-400">Order</th><th className="text-left p-4 text-sm font-semibold text-slate-500 dark:text-zinc-400">Brand</th><th className="text-left p-4 text-sm font-semibold text-slate-500 dark:text-zinc-400">Amount</th><th className="text-left p-4 text-sm font-semibold text-slate-500 dark:text-zinc-400">Status</th><th className="text-left p-4 text-sm font-semibold text-slate-500 dark:text-zinc-400">Date</th></tr></thead>
                  <tbody>
                    {myOrders.map((order) => (
                      <tr key={order.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="p-4"><p className="font-medium text-slate-900 dark:text-white">{order.service?.title || 'Service'}</p><p className="text-xs text-slate-400 dark:text-zinc-500">#{order.id.slice(0, 8)}</p></td>
                        <td className="p-4 text-sm text-slate-600 dark:text-zinc-400">{order.brand?.fullName || order.brand?.full_name || 'Brand'}</td>
                        <td className="p-4 font-bold text-slate-900 dark:text-white">${parseFloat(order.amount || '0').toLocaleString()}</td>
                        <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${order.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : order.status === 'in_progress' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : order.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{order.status}</span></td>
                        <td className="p-4 text-sm text-slate-500 dark:text-zinc-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Withdraw tab for creators
    if (!isBrand && dashboardTab === 'withdraw') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Withdraw <span className="text-primary">Money</span></h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Request withdrawal of your earnings</p>
            </div>
            <button onClick={() => setShowWithdrawModal(true)} disabled={balanceData.availableBalance <= 0} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all disabled:opacity-50">
              <span className="material-symbols-outlined text-lg">account_balance_wallet</span>Withdraw Funds
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-xl p-5 text-white">
              <p className="text-white/80 text-sm mb-1">Available Balance</p>
              <p className="text-3xl font-bold">${balanceData.availableBalance?.toLocaleString() || '0.00'}</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-5 border border-slate-200 dark:border-white/10">
              <p className="text-slate-500 dark:text-zinc-400 text-sm mb-1">Total Earned</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">${balanceData.totalEarned?.toLocaleString() || '0.00'}</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-5 border border-slate-200 dark:border-white/10">
              <p className="text-slate-500 dark:text-zinc-400 text-sm mb-1">Total Withdrawn</p>
              <p className="text-2xl font-bold text-emerald-600">${balanceData.totalWithdrawn?.toLocaleString() || '0.00'}</p>
            </div>
            <div className="bg-white dark:bg-surface-card rounded-xl p-5 border border-slate-200 dark:border-white/10">
              <p className="text-slate-500 dark:text-zinc-400 text-sm mb-1">Pending</p>
              <p className="text-2xl font-bold text-amber-600">${balanceData.pendingWithdrawals?.toLocaleString() || '0.00'}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10">
            <div className="p-5 border-b border-slate-100 dark:border-white/10"><h3 className="font-bold text-slate-900 dark:text-white">Withdrawal History</h3></div>
            {loadingWithdrawals ? (
              <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>
            ) : myWithdrawals.length === 0 ? (
              <div className="p-8 text-center"><span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-600 mb-2 block">receipt_long</span><p className="text-slate-500 dark:text-zinc-400">No withdrawals yet</p></div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/10">
                {myWithdrawals.map((w) => (
                  <div key={w.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">${parseFloat(w.amount).toLocaleString()}</p>
                      <p className="text-xs text-slate-400 dark:text-zinc-500">{new Date(w.createdAt).toLocaleDateString()} • {w.paymentMethod}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${w.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : w.status === 'failed' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{w.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showWithdrawModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-surface-card rounded-2xl w-full max-w-md border border-slate-200 dark:border-white/10">
                <div className="p-6 border-b border-slate-100 dark:border-white/10"><h3 className="text-xl font-bold text-slate-900 dark:text-white">Withdraw Funds</h3></div>
                <div className="p-6 space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-zinc-900 rounded-xl"><p className="text-sm text-slate-500 dark:text-zinc-400">Available Balance</p><p className="text-2xl font-bold text-slate-900 dark:text-white">${balanceData.availableBalance?.toLocaleString()}</p></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Amount ($)</label><input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} max={balanceData.availableBalance} className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-lg" placeholder="0.00" /></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Payment Method</label><select value={withdrawMethod} onChange={(e) => setWithdrawMethod(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"><option value="bank_transfer">Bank Transfer</option><option value="paystack">Paystack</option><option value="mobile_money">Mobile Money</option></select></div>
                </div>
                <div className="p-6 border-t border-slate-100 dark:border-white/10 flex gap-3">
                  <button onClick={() => { setShowWithdrawModal(false); setWithdrawAmount(''); }} className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold">Cancel</button>
                  <button onClick={handleWithdraw} disabled={processingWithdraw || !withdrawAmount} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-50">{processingWithdraw ? 'Processing...' : 'Withdraw'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Transactions tab (available for both creators and brands)
    if (dashboardTab === 'transactions') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Transaction <span className="text-primary">History</span></h2>
            <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">All your payments, earnings, and withdrawals</p>
          </div>

          {loadingTransactions ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>
          ) : transactions.length === 0 ? (
            <div className="bg-white dark:bg-surface-card rounded-2xl p-12 text-center border border-slate-200 dark:border-white/10">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-600 mb-4 block">receipt_long</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No transactions yet</h3>
              <p className="text-slate-500 dark:text-zinc-400">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/10">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.amount >= 0 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                    <span className="material-symbols-outlined">{tx.amount >= 0 ? 'arrow_downward' : 'arrow_upward'}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{tx.description}</p>
                    <p className="text-xs text-slate-400 dark:text-zinc-500">{new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{tx.amount >= 0 ? '+' : ''}${Math.abs(tx.amount).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${tx.status === 'completed' || tx.status === 'released' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Support tickets tab
    if (dashboardTab === 'support') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Support <span className="text-primary">Tickets</span></h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Get help from our support team</p>
            </div>
            <button onClick={() => setShowNewTicket(true)} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all">
              <span className="material-symbols-outlined text-lg">add</span>New Ticket
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10">
              <div className="p-5 border-b border-slate-100 dark:border-white/10"><h3 className="font-bold text-slate-900 dark:text-white">My Tickets</h3></div>
              {loadingTickets ? (
                <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>
              ) : myTickets.length === 0 ? (
                <div className="p-8 text-center"><span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-600 mb-2 block">confirmation_number</span><p className="text-slate-500 dark:text-zinc-400">No tickets yet</p></div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-white/10 max-h-[400px] overflow-y-auto">
                  {myTickets.map((ticket) => (
                    <button key={ticket.id} onClick={() => loadTicketDetails(ticket.id)} className={`w-full p-4 text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${selectedTicket?.id === ticket.id ? 'bg-primary/5' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-1">{ticket.subject}</p>
                        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${ticket.status === 'open' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : ticket.status === 'answered' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : ticket.status === 'closed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{ticket.status}</span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10">
              <div className="p-5 border-b border-slate-100 dark:border-white/10"><h3 className="font-bold text-slate-900 dark:text-white">Ticket Details</h3></div>
              {selectedTicket ? (
                <div className="p-5 space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-zinc-900 rounded-xl">
                    <h4 className="font-bold text-slate-900 dark:text-white">{selectedTicket.subject}</h4>
                    <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">{selectedTicket.description}</p>
                    <div className="flex gap-2 mt-3"><span className="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-400">{selectedTicket.category}</span><span className="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-400">{selectedTicket.priority}</span></div>
                  </div>
                  <div className="space-y-3 max-h-40 overflow-y-auto">
                    {selectedTicket.replies?.map((reply: any) => (
                      <div key={reply.id} className={`p-3 rounded-lg ${reply.isAdminReply || reply.is_admin_reply ? 'bg-primary/10 ml-4' : 'bg-slate-50 dark:bg-zinc-900 mr-4'}`}>
                        <p className="text-sm text-slate-700 dark:text-zinc-300">{reply.message}</p>
                        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">{reply.user?.fullName || reply.user?.full_name || 'Support'} • {new Date(reply.createdAt).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                  {selectedTicket.status !== 'closed' && (
                    <div className="flex gap-2">
                      <input type="text" value={ticketReply} onChange={(e) => setTicketReply(e.target.value)} className="flex-1 px-4 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm" placeholder="Type your reply..." />
                      <button onClick={handleTicketReply} disabled={!ticketReply.trim()} className="px-4 py-2 bg-primary text-white rounded-lg font-medium disabled:opacity-50">Send</button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center"><span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-600 mb-2 block">mail</span><p className="text-slate-500 dark:text-zinc-400">Select a ticket to view details</p></div>
              )}
            </div>
          </div>

          {showNewTicket && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-surface-card rounded-2xl w-full max-w-md border border-slate-200 dark:border-white/10">
                <div className="p-6 border-b border-slate-100 dark:border-white/10"><h3 className="text-xl font-bold text-slate-900 dark:text-white">Open New Ticket</h3></div>
                <div className="p-6 space-y-4">
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Subject</label><input type="text" value={newTicket.subject} onChange={(e) => setNewTicket({...newTicket, subject: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" placeholder="Brief summary of your issue" /></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Category</label><select value={newTicket.category} onChange={(e) => setNewTicket({...newTicket, category: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"><option value="general">General</option><option value="payment">Payment</option><option value="campaign">Campaign</option><option value="technical">Technical</option><option value="account">Account</option><option value="other">Other</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Priority</label><select value={newTicket.priority} onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Description</label><textarea value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-32 resize-none" placeholder="Describe your issue in detail..." /></div>
                </div>
                <div className="p-6 border-t border-slate-100 dark:border-white/10 flex gap-3">
                  <button onClick={() => { setShowNewTicket(false); setNewTicket({ subject: '', description: '', category: 'general', priority: 'medium' }); }} className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 font-bold">Cancel</button>
                  <button onClick={handleCreateTicket} disabled={creatingTicket} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-50">{creatingTicket ? 'Creating...' : 'Submit Ticket'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Brand-specific tabs
    if (isBrand && dashboardTab === 'influencer_search') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Influencer <span className="text-primary">Search</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Discover and connect with the perfect creators for your campaigns</p>
            </div>
            <button 
              onClick={() => setView('discovery')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all"
            >
              <span className="material-symbols-outlined text-lg">search</span>
              Browse All Creators
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-primary/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-primary text-2xl">groups</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{myCampaigns.reduce((acc, c) => acc + (c.applicationsCount || 0), 0)}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Interested Creators</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-emerald-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-emerald-500 text-2xl">handshake</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{proposals.filter(p => p.status === 'accepted').length}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Active Collaborations</p>
            </div>
            <div className="glass-card p-6 rounded-2xl bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-orange-500/30 text-center">
              <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-orange-500 text-2xl">bookmarks</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{proposals.length}</h3>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">Proposals Sent</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Search</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500">search</span>
                <input 
                  type="text" 
                  placeholder="Search by name, niche, or location..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <select className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary">
                <option value="">All Niches</option>
                <option value="fashion">Fashion & Beauty</option>
                <option value="tech">Technology</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="food">Food & Beverage</option>
                <option value="travel">Travel</option>
              </select>
              <button 
                onClick={() => setView('discovery')}
                className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all"
              >
                Search
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recently Viewed Creators</h3>
              <button onClick={() => setView('discovery')} className="text-primary text-sm font-medium hover:underline">View All</button>
            </div>
            <div className="p-8 text-center">
              <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">person_search</span>
              <p className="text-slate-500 dark:text-zinc-500 text-sm">No recently viewed creators</p>
              <button onClick={() => setView('discovery')} className="mt-4 px-6 py-2 bg-primary/10 text-primary rounded-lg font-medium text-sm hover:bg-primary/20 transition-all">
                Discover Creators
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isBrand && dashboardTab === 'budget') {
      const totalBudget = myCampaigns.reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0);
      const spentBudget = myCampaigns.filter(c => c.status === 'completed').reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0);
      const activeBudget = myCampaigns.filter(c => c.status === 'active').reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0);
      const remainingBudget = totalBudget - spentBudget;
      
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Budget <span className="text-primary">Management</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Track campaign spending and manage your marketing budget</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="Total Budget" value={`$${formatNumber(totalBudget)}`} icon="account_balance" color="primary" />
            <StatCard label="Active Budget" value={`$${formatNumber(activeBudget)}`} icon="trending_up" color="orange" />
            <StatCard label="Spent" value={`$${formatNumber(spentBudget)}`} icon="receipt" color="rose" />
            <StatCard label="Remaining" value={`$${formatNumber(remainingBudget)}`} icon="savings" color="purple" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="p-6 border-b border-slate-100 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Budget Allocation by Campaign</h3>
              </div>
              {myCampaigns.length === 0 ? (
                <div className="p-8 text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">pie_chart</span>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm">No campaigns to show</p>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  {myCampaigns.slice(0, 5).map((campaign: any) => (
                    <div key={campaign.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        <span className="text-slate-900 dark:text-white text-sm font-medium truncate max-w-[200px]">{campaign.title}</span>
                      </div>
                      <span className="text-slate-600 dark:text-zinc-400 text-sm font-bold">${parseFloat(campaign.budget || 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="p-6 border-b border-slate-100 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Monthly Spending</h3>
              </div>
              <div className="p-6">
                {(() => {
                  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                  const monthlyData = months.map((month, i) => {
                    const monthCampaigns = myCampaigns.filter(c => {
                      const date = new Date(c.createdAt || c.created_at);
                      return date.getMonth() === i;
                    });
                    return monthCampaigns.reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0);
                  });
                  const maxSpend = Math.max(...monthlyData, 1);
                  
                  return (
                    <div className="h-48 flex items-end justify-between gap-2">
                      {months.map((month, i) => (
                        <div key={month} className="flex-1 flex flex-col items-center gap-2">
                          <span className="text-[10px] text-slate-600 dark:text-zinc-400 font-bold">
                            {monthlyData[i] > 0 ? `$${formatNumber(monthlyData[i])}` : '-'}
                          </span>
                          <div 
                            className="w-full bg-gradient-to-t from-primary to-primary/60 rounded-t-lg transition-all hover:from-primary/90" 
                            style={{ height: monthlyData[i] > 0 ? `${(monthlyData[i] / maxSpend) * 100}%` : '4px', minHeight: '4px' }}
                          ></div>
                          <span className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium">{month}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Campaign Budgets</h3>
              <button onClick={() => setShowCreateCampaign(true)} className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">add</span>
                Add Campaign
              </button>
            </div>
            {myCampaigns.length === 0 ? (
              <div className="p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">account_balance_wallet</span>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">No campaigns created yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-white/5">
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Campaign</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Budget</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Status</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myCampaigns.map((campaign: any) => (
                      <tr key={campaign.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="p-4">
                          <span className="text-slate-900 dark:text-white font-medium">{campaign.title}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-slate-900 dark:text-white font-bold">${parseFloat(campaign.budget || 0).toLocaleString()}</span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            campaign.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                            campaign.status === 'completed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                          }`}>
                            {campaign.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 dark:text-zinc-500 text-sm">
                          {new Date(campaign.createdAt || campaign.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (isBrand && dashboardTab === 'payments') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Payment <span className="text-primary">Management</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Manage payments to creators and track transaction history</p>
            </div>
            <button className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all">
              <span className="material-symbols-outlined text-lg">add_card</span>
              Add Payment Method
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="Total Paid" value={`$${formatNumber(myCampaigns.filter(c => c.status === 'completed').reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0))}`} icon="payments" color="primary" />
            <StatCard label="Pending Payments" value={`$${formatNumber(myCampaigns.filter(c => c.status === 'active').reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0))}`} icon="schedule" color="orange" />
            <StatCard label="This Month" value={`$${formatNumber(0)}`} icon="calendar_today" color="purple" />
            <StatCard label="Creators Paid" value={proposals.filter(p => p.status === 'accepted').length.toString()} icon="group" color="rose" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold">All</button>
                  <button className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-zinc-400 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5">Completed</button>
                  <button className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-zinc-400 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5">Pending</button>
                </div>
              </div>
              <div className="p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">receipt_long</span>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">No transactions yet</p>
                <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Payments to creators will appear here</p>
              </div>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
              <div className="p-6 border-b border-slate-100 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Payment Methods</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 flex items-center gap-4">
                  <div className="w-12 h-8 rounded bg-gradient-to-r from-blue-600 to-blue-400 flex items-center justify-center">
                    <span className="text-white font-bold text-xs">VISA</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white text-sm font-medium">•••• 4242</p>
                    <p className="text-slate-500 dark:text-zinc-500 text-xs">Expires 12/25</p>
                  </div>
                  <span className="text-emerald-500 text-xs font-bold">Default</span>
                </div>
                <button className="w-full p-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-500 text-sm font-medium hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-lg">add</span>
                  Add New Card
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pending Creator Payments</h3>
            </div>
            {proposals.filter(p => p.status === 'accepted').length === 0 ? (
              <div className="p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3 block">pending_actions</span>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">No pending payments</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {proposals.filter(p => p.status === 'accepted').map((proposal: any) => (
                  <div key={proposal.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-burgundy to-dark-maroon flex items-center justify-center text-champagne font-bold">
                        {proposal.creatorName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <p className="text-slate-900 dark:text-white font-medium">{proposal.creatorName || 'Creator'}</p>
                        <p className="text-slate-500 dark:text-zinc-500 text-xs">{proposal.title}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-slate-900 dark:text-white font-bold">${proposal.budget}</span>
                      <button className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 transition-all">
                        Pay Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (isBrand && dashboardTab === 'invoices') {
      return (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Invoice <span className="text-primary">Management</span>
              </h2>
              <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Generate, view, and manage invoices for your campaigns</p>
            </div>
            <button className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all">
              <span className="material-symbols-outlined text-lg">add</span>
              Create Invoice
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="Total Invoiced" value={`$${formatNumber(myCampaigns.reduce((acc, c) => acc + (parseFloat(c.budget) || 0), 0))}`} icon="description" color="primary" />
            <StatCard label="Paid Invoices" value={myCampaigns.filter(c => c.status === 'completed').length.toString()} icon="check_circle" color="purple" />
            <StatCard label="Pending" value={myCampaigns.filter(c => c.status === 'active').length.toString()} icon="pending" color="orange" />
            <StatCard label="Overdue" value="0" icon="warning" color="rose" />
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">All Invoices</h3>
              <div className="flex gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 text-[18px]">search</span>
                  <input 
                    type="text"
                    value={invoiceSearch}
                    onChange={(e) => setInvoiceSearch(e.target.value)}
                    placeholder="Search invoices..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <select className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm">
                  <option value="all">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>
            
            {myCampaigns.length === 0 ? (
              <div className="p-12 text-center">
                <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">receipt_long</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Invoices Yet</h3>
                <p className="text-slate-500 dark:text-zinc-400 text-sm max-w-md mx-auto">
                  Invoices will be automatically generated when you complete campaign payments with creators.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-white/5">
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Invoice ID</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Campaign</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Amount</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Status</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Date</th>
                      <th className="text-left p-4 text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myCampaigns.filter(c => !invoiceSearch || c.title.toLowerCase().includes(invoiceSearch.toLowerCase())).map((campaign: any, index: number) => (
                      <tr key={campaign.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="p-4">
                          <span className="text-primary font-mono text-sm">INV-{String(index + 1).padStart(4, '0')}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-slate-900 dark:text-white font-medium">{campaign.title}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-slate-900 dark:text-white font-bold">${parseFloat(campaign.budget || 0).toLocaleString()}</span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            campaign.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                            campaign.status === 'active' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                          }`}>
                            {campaign.status === 'completed' ? 'Paid' : campaign.status === 'active' ? 'Pending' : campaign.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 dark:text-zinc-500 text-sm">
                          {new Date(campaign.createdAt || campaign.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-primary hover:bg-primary/10 transition-all" title="View">
                              <span className="material-symbols-outlined text-[18px]">visibility</span>
                            </button>
                            <button className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-primary hover:bg-primary/10 transition-all" title="Download">
                              <span className="material-symbols-outlined text-[18px]">download</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (dashboardTab === 'settings') {
      return (
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-slate-200 dark:border-[#333] p-8 text-left max-w-4xl mx-auto space-y-10 shadow-lg animate-fade-in transition-colors">
           <div className="flex items-center gap-6 mb-12">
             <img src={profileData.avatarUrl} className="size-24 rounded-2xl object-cover border border-slate-200 dark:border-[#333] shadow-xl" alt="Avatar" />
             <div className="flex-1">
               <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{profileData.fullName}</h2>
               <p className="text-primary text-xs font-bold uppercase tracking-widest">{profileData.handle}</p>
             </div>
             <button onClick={() => setView('profile')} className="bg-slate-900 dark:bg-white text-white dark:text-black px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all">Preview Profile</button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <AdminInput label="Full Name" value={profileData.fullName} onChange={(v:string) => setProfileData({...profileData, fullName: v})} />
             <AdminInput label="Handle" value={profileData.handle} onChange={(v:string) => setProfileData({...profileData, handle: v})} />
             <AdminInput label="Avatar URL" value={profileData.avatarUrl} onChange={(v:string) => setProfileData({...profileData, avatarUrl: v})} />
             <AdminInput label="Email" value={profileData.email} onChange={(v:string) => setProfileData({...profileData, email: v})} />
           </div>

           <div className="pt-8 border-t border-slate-200 dark:border-[#333] flex justify-end">
             <button onClick={handleSave} disabled={saving} className="bg-primary text-white px-10 py-3 rounded-lg font-bold uppercase tracking-widest text-[11px] hover:bg-primary-hover transition-colors disabled:opacity-50">
               {saving ? 'Saving...' : 'Sync Profile'}
             </button>
           </div>
        </div>
      );
    }

    if (isBrand) {
      return (
        <div className="space-y-8 animate-fade-in text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Hello, Brand Manager! <span className="text-2xl">✨</span></h2>
              <p className="text-slate-500 dark:text-text-secondary text-base font-light">Your influencer marketing overview for this month.</p>
            </div>
            <div className="flex gap-2">
              <button className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white text-xs font-medium px-4 py-2 rounded-full border border-slate-200 dark:border-white/5 transition-colors flex items-center gap-2 shadow-sm">
                <span>This Quarter</span>
                <span className="material-symbols-outlined text-[16px]">expand_more</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard label="Total Influencers Engaged" value="124" trend="+8" trendUp icon="groups" color="primary" />
            <StatCard label="Active Campaigns" value="12" icon="campaign" color="orange" />
            <StatCard label="Remaining Budget" value="$24,850" icon="account_balance_wallet" color="purple" />
            <StatCard label="Overall ROI" value="3.4x" trend="14%" trendUp icon="monitoring" color="rose" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Campaign Performance</h3>
                  <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Cross-campaign engagement tracking</p>
                </div>
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-primary"></span>
                    <span className="text-xs text-slate-500 dark:text-text-secondary font-medium">Engagement</span>
                  </div>
                  <button className="text-primary hover:text-primary-hover text-sm font-bold flex items-center gap-1 transition-colors">
                    Detailed Report <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end min-h-[280px] relative">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                  {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-slate-200 dark:bg-white/5 border-t border-dashed border-slate-200 dark:border-white/10"></div>)}
                </div>
                <div className="w-full h-full relative z-10 pl-2">
                  <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 478 150">
                    <defs>
                      <linearGradient id="chartGradientBrand" x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor="#9e1c31" stopOpacity="0.4"></stop>
                        <stop offset="1" stopColor="#9e1c31" stopOpacity="0"></stop>
                      </linearGradient>
                    </defs>
                    <path d="M0 120 C40 120 60 40 100 40 C140 40 160 90 200 90 C240 90 260 20 300 20 C340 20 360 70 400 70 C440 70 460 30 478 30 V150 H0 Z" fill="url(#chartGradientBrand)"></path>
                    <path d="M0 120 C40 120 60 40 100 40 C140 40 160 90 200 90 C240 90 260 20 300 20 C340 20 360 70 400 70 C440 70 460 30 478 30" stroke="#9e1c31" strokeWidth="3" strokeLinecap="round"></path>
                  </svg>
                </div>
                <div className="flex justify-between mt-6 text-[10px] font-bold text-slate-400 dark:text-text-secondary uppercase tracking-widest px-2">
                  <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
                </div>
              </div>
            </div>

            <div className="xl:col-span-1 glass-card rounded-2xl p-6 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-2">
                Recent Proposals <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              </h3>
              <div className="space-y-5 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-3">inbox</span>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm font-medium">No proposals yet</p>
                  <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Proposals from creators will appear here</p>
                </div>
              </div>
              <button className="w-full mt-6 py-3 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition active:scale-[0.98]">
                Review All Proposals
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex flex-wrap gap-4 justify-between items-center text-left">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Active Campaigns</h3>
                <p className="text-xs text-slate-500 dark:text-text-secondary mt-0.5">Manage your ongoing brand collaborations</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-text-secondary text-[11px] uppercase tracking-wider border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.01]">
                    <th className="px-8 py-4 font-bold">Campaign</th>
                    <th className="px-6 py-4 font-bold">Partners</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">ROI Tracker</th>
                    <th className="px-8 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
                  <tr className="group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl p-2.5 border border-purple-500/20"><span className="material-symbols-outlined">shopping_bag</span></div>
                        <div>
                          <p className="text-slate-900 dark:text-white font-bold text-sm group-hover:text-primary transition-colors">Tech Week Nigeria</p>
                          <p className="text-slate-500 dark:text-text-secondary text-xs mt-0.5">Jan 12 - Feb 20</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex -space-x-3">
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-cover bg-center" style={{backgroundImage: `url('https://ui-avatars.com/api/?name=Creator+1&background=7e1122&color=fff&size=100')`}}></div>
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-cover bg-center" style={{backgroundImage: `url('https://ui-avatars.com/api/?name=Creator+2&background=560B18&color=F2E5C6&size=100')`}}></div>
                        <div className="size-8 rounded-full ring-2 ring-white dark:ring-[#161B21] bg-slate-100 dark:bg-surface-dark flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-white/10">+4</div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                        <span className="size-1.5 rounded-full bg-primary animate-pulse"></span> Live
                      </span>
                    </td>
                    <td className="px-6 py-5 min-w-[180px]">
                      <div className="w-full bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/5 rounded-full h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-primary to-rose-600 h-2 rounded-full" style={{width: '78%'}}></div>
                      </div>
                      <p className="text-slate-500 dark:text-text-secondary text-[10px] mt-1.5 font-bold text-right w-full">2.8x ROI</p>
                    </td>
                    <td className="px-8 py-5 text-right"><button className="text-slate-700 dark:text-white font-bold text-xs border border-slate-200 dark:border-white/10 hover:bg-primary hover:border-primary hover:text-white rounded-full px-5 py-2.5 transition-all">Analytics</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="text-left mt-10">
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Discover Creators</h3>
              <a className="text-primary hover:text-slate-900 dark:hover:text-white text-sm font-bold flex items-center gap-1 transition-all group" href="#" onClick={(e) => { e.preventDefault(); setView('discovery'); }}>
                Influencer Search <span className="material-symbols-outlined text-sm transform group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </a>
            </div>
            <div className="bg-white dark:bg-surface-card/40 rounded-2xl p-8 border border-slate-200/50 dark:border-white/5 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-4 block">person_search</span>
              <h4 className="text-lg font-bold text-slate-700 dark:text-white mb-2">Find Your Perfect Creators</h4>
              <p className="text-slate-500 dark:text-zinc-500 text-sm mb-6 max-w-md mx-auto">Browse our network of verified African creators to find the perfect match for your brand campaigns.</p>
              <button 
                onClick={() => setView('discovery')} 
                className="bg-primary text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-primary-hover transition-all"
              >
                Explore Creators
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-8 animate-fade-in text-left">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
          <div className="relative">
            <div className="absolute -left-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Hello, {userName}! <span className="text-2xl animate-pulse">👋</span></h2>
            <p className="text-slate-500 dark:text-text-secondary text-base font-light">Here’s what’s happening in your network today.</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white text-xs font-medium px-4 py-2 rounded-full border border-slate-200 dark:border-white/5 transition-colors flex items-center gap-2 shadow-sm">
              <span>Last 30 Days</span>
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard label="Total Reach" value={formatNumber(dashboardStats.totalReach)} icon="visibility" color="primary" />
          <StatCard label="Active Collabs" value={dashboardStats.activeCollabs.toString()} icon="handshake" color="orange" />
          <StatCard label="Total Earnings" value={`$${dashboardStats.totalEarnings.toLocaleString()}`} icon="account_balance_wallet" color="purple" />
          <StatCard label="Engagement Rate" value={`${dashboardStats.engagementRate}%`} icon="favorite" color="rose" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 glass-card rounded-2xl p-8 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Campaign Performance</h3>
                <p className="text-slate-500 dark:text-text-secondary text-sm mt-1">Engagement trends over time</p>
              </div>
              <button className="text-primary hover:text-primary-hover text-sm font-bold flex items-center gap-1 transition-colors">
                View Report <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-end min-h-[280px] relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8">
                {[1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-slate-200 dark:bg-white/5 border-t border-dashed border-slate-200 dark:border-white/10"></div>)}
              </div>
              <div className="w-full h-full relative z-10 pl-2 mt-4">
                <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 478 150">
                  <defs>
                    <linearGradient id="chartGradientCreator" x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="#9e1c31" stopOpacity="0.4"></stop>
                      <stop offset="1" stopColor="#9e1c31" stopOpacity="0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M0 109 C18 109 18 21 36 21 C54 21 54 41 72 41 C90 41 90 93 108 93 C127 93 127 33 145 33 C163 33 163 101 181 101 C199 101 199 61 217 61 C236 61 236 45 254 45 C272 45 272 121 290 121 C308 121 308 149 326 149 C344 149 344 1 363 1 C381 1 381 81 399 81 C417 81 417 129 435 129 C453 129 453 25 472 25 V150 H0 Z" fill="url(#chartGradientCreator)"></path>
                  <path d="M0 109 C18 109 18 21 36 21 C54 21 54 41 72 41 C90 41 90 93 108 93 C127 93 127 33 145 33 C163 33 163 101 181 101 C199 101 199 61 217 61 C236 61 236 45 254 45 C272 45 272 121 290 121 C308 121 308 149 326 149 C344 149 344 1 363 1 C381 1 381 81 399 81 C417 81 417 129 435 129 C453 129 453 25 472 25" stroke="#9e1c31" strokeWidth="3" strokeLinecap="round"></path>
                </svg>
              </div>
              <div className="flex justify-between mt-6 text-xs font-semibold text-slate-400 dark:text-text-secondary uppercase tracking-widest px-2">
                <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
              </div>
            </div>
          </div>
          <div className="xl:col-span-1 glass-card rounded-2xl p-6 flex flex-col bg-white dark:bg-surface-card/40 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-2">
              Recent Activity <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            </h3>
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <span className="material-symbols-outlined text-3xl text-slate-300 dark:text-zinc-700 mb-2">history</span>
                <p className="text-slate-500 dark:text-zinc-500 text-sm">No recent activity</p>
                <p className="text-slate-400 dark:text-zinc-600 text-xs mt-1">Your activity will appear here</p>
              </div>
            </div>
            <button className="w-full mt-6 py-3 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition active:scale-[0.98]">
              View All Activity
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0B0F13] font-sans text-slate-900 dark:text-white transition-colors duration-500">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white dark:bg-[#0B0F13] border-r border-slate-200 dark:border-border-subtle 
        flex flex-col flex-shrink-0 z-50 transition-transform duration-300 transform 
        lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="h-24 px-8 flex items-center justify-between border-b border-slate-100 dark:border-border-subtle/50 shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="relative flex items-center justify-center size-8 rounded-lg overflow-hidden">
              <img src="/logo.png" alt="Content Africa" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col text-left">
              <h1 className="text-slate-900 dark:text-white text-lg font-bold tracking-tight leading-none mb-1">Content Africa</h1>
              <p className="text-slate-400 dark:text-text-secondary text-[11px] font-medium tracking-wide uppercase opacity-70">{isBrand ? 'Brand Portal' : 'Creator OS'}</p>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-8 flex flex-col gap-1.5 scrollbar-hide">
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">Main Menu</p>
          <NavItem icon="space_dashboard" label="Dashboard" active={dashboardTab === 'dashboard'} onClick={() => { setDashboardTab('dashboard'); setIsSidebarOpen(false); }} />
          {isBrand ? (
            <>
              <NavItem icon="groups" label="Influencer Search" active={dashboardTab === 'influencer_search'} onClick={() => { setDashboardTab('influencer_search'); setIsSidebarOpen(false); }} />
              <NavItem icon="rocket_launch" label="Campaign Management" active={dashboardTab === 'campaigns'} onClick={() => { setDashboardTab('campaigns'); setIsSidebarOpen(false); }} />
              <NavItem icon="monitoring" label="Analytics" active={dashboardTab === 'analytics'} onClick={() => { setDashboardTab('analytics'); setIsSidebarOpen(false); }} />
            </>
          ) : (
            <>
              <NavItem icon="storefront" label="My Services" active={dashboardTab === 'services'} onClick={() => { setDashboardTab('services'); setIsSidebarOpen(false); }} badge="New" />
              <NavItem icon="shopping_bag" label="Orders" active={dashboardTab === 'orders'} onClick={() => { setDashboardTab('orders'); setIsSidebarOpen(false); }} />
              <NavItem icon="rocket_launch" label="Campaigns" active={dashboardTab === 'campaigns'} onClick={() => { setDashboardTab('campaigns'); setIsSidebarOpen(false); }} />
              <NavItem icon="monitoring" label="Analytics" active={dashboardTab === 'analytics'} onClick={() => { setDashboardTab('analytics'); setIsSidebarOpen(false); }} />
            </>
          )}
          <NavItem icon="forum" label="Messages" active={dashboardTab === 'messages'} onClick={() => { setDashboardTab('messages'); setIsSidebarOpen(false); }} badge={isBrand ? "8" : "3"} />
          <NavItem icon="contract" label="Proposals" active={dashboardTab === 'proposals'} onClick={() => { setDashboardTab('proposals'); setIsSidebarOpen(false); }} />
          {!isBrand && (
            <NavItem icon="photo_library" label="My Portfolio" active={dashboardTab === 'portfolio'} onClick={() => { setDashboardTab('portfolio'); setIsSidebarOpen(false); }} />
          )}
          
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">{isBrand ? 'Finances' : 'Monetization'}</p>
          {isBrand ? (
            <>
              <NavItem icon="account_balance" label="Budget" active={dashboardTab === 'budget'} onClick={() => { setDashboardTab('budget'); setIsSidebarOpen(false); }} />
              <NavItem icon="credit_card" label="Payments" active={dashboardTab === 'payments'} onClick={() => { setDashboardTab('payments'); setIsSidebarOpen(false); }} />
              <NavItem icon="receipt_long" label="Invoices" active={dashboardTab === 'invoices'} onClick={() => { setDashboardTab('invoices'); setIsSidebarOpen(false); }} />
            </>
          ) : (
            <>
              <NavItem icon="account_balance_wallet" label="Withdraw" active={dashboardTab === 'withdraw'} onClick={() => { setDashboardTab('withdraw'); setIsSidebarOpen(false); }} />
              <NavItem icon="receipt_long" label="Transactions" active={dashboardTab === 'transactions'} onClick={() => { setDashboardTab('transactions'); setIsSidebarOpen(false); }} />
              <NavItem icon="diversity_3" label="Payments & Billing" active={dashboardTab === 'payments'} onClick={() => { setDashboardTab('payments'); setIsSidebarOpen(false); }} />
            </>
          )}
          
          {!isBrand && (
            <>
              <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">Learning</p>
              <NavItem icon="school" label="Creator Academy" active={dashboardTab === 'learning'} onClick={() => { setDashboardTab('learning'); setIsSidebarOpen(false); }} />
              <NavItem icon="auto_stories" label="My Courses" active={dashboardTab === 'my_courses'} onClick={() => { setDashboardTab('my_courses'); setIsSidebarOpen(false); }} />
            </>
          )}
          
          {!isBrand && (
            <div className="mt-6 mx-2 p-4 rounded-xl bg-gradient-to-br from-slate-50 to-white dark:from-[#1a1a1a] dark:to-[#141414] border border-slate-200 dark:border-white/10 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  <div className="size-12 rounded-xl ring-2 ring-primary/30 bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center overflow-hidden">
                    {profileData.avatarUrl && profileData.avatarUrl !== '/default-avatar.png' ? (
                      <img src={profileData.avatarUrl} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                      <span className="text-white font-bold text-lg">{profileData.fullName?.charAt(0)?.toUpperCase() || 'U'}</span>
                    )}
                  </div>
                  {calculateProfileScore() === 100 && (
                    <span className="absolute -bottom-1 -right-1 size-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white dark:border-[#141414]">
                      <span className="material-symbols-outlined text-white text-xs">check</span>
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{profileData.fullName || 'Your Name'}</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">{profileData.handle || '@handle'}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-zinc-500">Profile Strength</span>
                  <span className="font-bold text-primary">{calculateProfileScore()}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${calculateProfileScore()}%` }}
                  ></div>
                </div>
              </div>

              {profileData.bio && (
                <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 mb-3">{profileData.bio}</p>
              )}

              <div className="flex flex-wrap gap-1.5 mb-3">
                {profileData.location && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-[10px] text-slate-600 dark:text-zinc-400">
                    <span className="material-symbols-outlined text-xs">location_on</span>
                    {profileData.location}
                  </span>
                )}
                {profileData.languages && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-[10px] text-slate-600 dark:text-zinc-400">
                    <span className="material-symbols-outlined text-xs">translate</span>
                    {profileData.languages}
                  </span>
                )}
                {Object.keys(profilePlatforms).length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-[10px] text-primary font-medium">
                    {formatFollowers(getTotalFollowers())} followers
                  </span>
                )}
              </div>

              {Object.keys(profilePlatforms).length > 0 && (
                <div className="flex gap-1.5 mb-3">
                  {Object.entries(profilePlatforms).slice(0, 4).map(([platform, data]: [string, any]) => (
                    <div key={platform} className="flex items-center justify-center size-7 rounded-lg bg-slate-100 dark:bg-white/5" title={`${platform}: ${data.followers || 0} followers`}>
                      <span className="text-xs">
                        {platform === 'instagram' ? '📸' : platform === 'tiktok' ? '🎵' : platform === 'youtube' ? '▶️' : '🐦'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {profilePortfolio.length > 0 && (
                <div className="mb-4">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Portfolio</p>
                  <div className="flex gap-1">
                    {profilePortfolio.slice(0, 3).map((item: any, i: number) => (
                      <div key={i} className="flex-1 h-12 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <span className="material-symbols-outlined text-slate-400 dark:text-zinc-600 text-sm">
                            {item.type === 'video' ? 'play_circle' : 'link'}
                          </span>
                        )}
                      </div>
                    ))}
                    {profilePortfolio.length > 3 && (
                      <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-500">+{profilePortfolio.length - 3}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button 
                onClick={openEditProfile}
                className="w-full py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                Edit Profile
              </button>
            </div>
          )}
          
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">Support</p>
          <NavItem icon="support_agent" label="Support Tickets" active={dashboardTab === 'support'} onClick={() => { setDashboardTab('support'); setIsSidebarOpen(false); }} />

          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2 mt-6">Account</p>
          <NavItem icon="tune" label="Settings" active={dashboardTab === 'settings'} onClick={() => { setDashboardTab('settings'); setIsSidebarOpen(false); }} />
          <NavItem icon="cottage" label="Return Home" active={false} onClick={() => setView('landing')} />
        </div>
        <div className="p-4 border-t border-burgundy/10 dark:border-champagne/10">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-champagne/30 to-champagne/10 dark:from-burgundy/20 dark:to-transparent border border-burgundy/10 dark:border-champagne/10 hover:border-burgundy/30 dark:hover:border-champagne/20 transition-all group cursor-pointer shadow-sm">
            <div className="relative shrink-0">
              <div className="rounded-full size-10 ring-2 ring-burgundy/30 dark:ring-champagne/30 bg-gradient-to-br from-burgundy to-dark-maroon flex items-center justify-center text-champagne font-bold text-sm overflow-hidden">
                {userAvatar && userAvatar !== '/default-avatar.png' ? (
                  <img 
                    src={userAvatar} 
                    className="w-full h-full object-cover" 
                    alt="Profile"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <span className={userAvatar && userAvatar !== '/default-avatar.png' ? 'hidden' : ''}>
                  {userName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="absolute bottom-0 right-0 size-2.5 bg-emerald-500 rounded-full border-2 border-champagne dark:border-deep-wine shadow-sm"></div>
            </div>
            <div className="flex flex-col overflow-hidden text-left flex-1 min-w-0">
              <p className="text-burgundy dark:text-champagne text-sm font-bold truncate group-hover:text-dark-maroon dark:group-hover:text-sand-gold transition-colors">{userName || 'User'}</p>
              <p className="text-dark-maroon/60 dark:text-champagne/60 text-[10px] uppercase font-bold tracking-tight">{isBrand ? 'Brand Manager' : 'Content Creator'}</p>
            </div>
            <button onClick={logout} className="shrink-0 p-2 rounded-lg text-burgundy/60 dark:text-champagne/60 hover:text-burgundy dark:hover:text-champagne hover:bg-burgundy/10 dark:hover:bg-champagne/10 transition-all" title="Logout">
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-50 dark:bg-background-dark transition-colors duration-500">
        <header className="h-20 lg:h-24 flex items-center justify-between px-4 sm:px-6 lg:px-10 z-10 shrink-0 border-b border-slate-200/50 dark:border-white/5 bg-white/80 dark:bg-surface-card/50 backdrop-blur-md">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center w-10 h-10 text-slate-700 dark:text-white mr-2 sm:mr-4 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 shadow-sm hover:bg-slate-200 dark:hover:bg-white/20 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>
          <div className="hidden md:flex flex-1 max-w-lg h-12">
            <div className="glass-search-input flex w-full items-center rounded-full px-5 h-full relative overflow-hidden group">
              <span className="material-symbols-outlined text-slate-400 dark:text-text-secondary/60 relative z-10 text-[20px]">search</span>
              <input className="bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-text-secondary/50 focus:ring-0 w-full ml-3 text-sm relative z-10 font-medium tracking-wide" placeholder={isBrand ? "Find creators, manage campaigns..." : "Search influencers, campaigns, or tags..."} type="text"/>
            </div>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <button 
              onClick={toggleTheme}
              className="p-3 rounded-full text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent"
            >
              <span className="material-symbols-outlined text-[22px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button className="relative p-3 rounded-full text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent">
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(158,28,49,0.8)]"></span>
            </button>
            <button 
              onClick={() => isBrand ? setShowCreateCampaign(true) : setDashboardTab('marketplace')} 
              className="flex items-center gap-2 bg-gradient-to-r from-burgundy to-dark-maroon text-champagne pl-3 sm:pl-4 pr-3 sm:pr-5 py-3 sm:py-2.5 rounded-full text-sm font-semibold hover:from-dark-maroon hover:to-deep-wine transition-all shadow-[0_4px_20px_rgba(117,22,45,0.4)] hover:shadow-[0_6px_25px_rgba(117,22,45,0.5)] transform hover:-translate-y-0.5 active:translate-y-0 border border-champagne/10"
            >
              <span className="material-symbols-outlined text-[22px] sm:text-[20px]">add</span>
              <span className="hidden sm:inline">{isBrand ? 'Create Campaign' : 'Find Campaigns'}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 scroll-smooth pb-20">
          {/* Activation Banner for Unactivated Users */}
          {authUser && !authUser.isActivated && (
            <div className="max-w-7xl mx-auto mb-6">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-800/30 flex items-center justify-center">
                  <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-2xl">mail</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-amber-800 dark:text-amber-300 text-lg">Activate Your Account</h3>
                  <p className="text-amber-700 dark:text-amber-400 text-sm mt-1">
                    Check your email for an activation link to unlock full access to all features. Without activation, some features may be limited.
                  </p>
                  {activationMessage && (
                    <p className="text-emerald-600 dark:text-emerald-400 text-sm mt-2 font-medium">{activationMessage}</p>
                  )}
                </div>
                <button
                  onClick={async () => {
                    setResendingActivation(true);
                    setActivationMessage('');
                    try {
                      const res = await fetch('/api/auth/resend-activation', {
                        method: 'POST',
                        credentials: 'include'
                      });
                      const data = await res.json();
                      if (res.ok) {
                        setActivationMessage('Activation email sent! Check your inbox.');
                      } else {
                        setActivationMessage(data.message || 'Failed to resend activation email');
                      }
                    } catch (err) {
                      setActivationMessage('Failed to resend activation email');
                    } finally {
                      setResendingActivation(false);
                    }
                  }}
                  disabled={resendingActivation}
                  className="flex-shrink-0 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {resendingActivation ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-lg">forward_to_inbox</span>
                      Resend Activation Email
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </div>
      </main>

      {/* Create Campaign Modal */}
      {showCreateCampaign && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-deep-wine rounded-3xl w-full max-w-2xl border border-burgundy/20 dark:border-champagne/10 shadow-2xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-burgundy/10 dark:border-champagne/10 flex items-center justify-between bg-gradient-to-r from-champagne/20 to-transparent dark:from-burgundy/30">
              <div>
                <h3 className="text-xl font-bold text-burgundy dark:text-champagne">Create New Campaign</h3>
                <p className="text-dark-maroon/60 dark:text-champagne/60 text-sm mt-1">Launch a campaign to find the perfect creators</p>
              </div>
              <button onClick={() => setShowCreateCampaign(false)} className="text-burgundy/60 dark:text-champagne/60 hover:text-burgundy dark:hover:text-champagne p-2 rounded-lg hover:bg-burgundy/10 dark:hover:bg-champagne/10 transition-all">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Campaign Title *</label>
                  <input
                    type="text"
                    value={newCampaign.title}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Summer Fashion Launch 2026"
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Description *</label>
                  <textarea
                    value={newCampaign.description}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your campaign goals, what you're looking for in creators, and key messaging..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Budget (USD)</label>
                  <input
                    type="number"
                    value={newCampaign.budget}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, budget: e.target.value }))}
                    placeholder="e.g. 5000"
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Niche / Category</label>
                  <select
                    value={newCampaign.niche}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, niche: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                  >
                    <option value="lifestyle">Lifestyle</option>
                    <option value="fashion">Fashion & Beauty</option>
                    <option value="tech">Technology</option>
                    <option value="food">Food & Beverage</option>
                    <option value="travel">Travel</option>
                    <option value="fitness">Health & Fitness</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="business">Business & Finance</option>
                    <option value="education">Education</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Deadline</label>
                  <input
                    type="date"
                    value={newCampaign.deadline}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, deadline: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Target Audience</label>
                  <input
                    type="text"
                    value={newCampaign.targetAudience}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, targetAudience: e.target.value }))}
                    placeholder="e.g. Young professionals 25-35"
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Campaign Type</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setNewCampaign(prev => ({ ...prev, campaignType: 'remote' }))}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                        newCampaign.campaignType === 'remote'
                          ? 'border-burgundy dark:border-champagne bg-burgundy/10 dark:bg-champagne/10 text-burgundy dark:text-champagne'
                          : 'border-burgundy/20 dark:border-champagne/20 text-burgundy/60 dark:text-champagne/60 hover:border-burgundy/40 dark:hover:border-champagne/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">language</span>
                      Remote
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewCampaign(prev => ({ ...prev, campaignType: 'in-person' }))}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                        newCampaign.campaignType === 'in-person'
                          ? 'border-burgundy dark:border-champagne bg-burgundy/10 dark:bg-champagne/10 text-burgundy dark:text-champagne'
                          : 'border-burgundy/20 dark:border-champagne/20 text-burgundy/60 dark:text-champagne/60 hover:border-burgundy/40 dark:hover:border-champagne/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">location_on</span>
                      In-Person
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewCampaign(prev => ({ ...prev, campaignType: 'hybrid' }))}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                        newCampaign.campaignType === 'hybrid'
                          ? 'border-burgundy dark:border-champagne bg-burgundy/10 dark:bg-champagne/10 text-burgundy dark:text-champagne'
                          : 'border-burgundy/20 dark:border-champagne/20 text-burgundy/60 dark:text-champagne/60 hover:border-burgundy/40 dark:hover:border-champagne/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">sync_alt</span>
                      Hybrid
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Deliverables</label>
                  <textarea
                    value={newCampaign.deliverables}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, deliverables: e.target.value }))}
                    placeholder="e.g. 2 Instagram Reels, 3 Stories, 1 Feed Post..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all resize-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy dark:text-champagne/80 mb-2">Requirements</label>
                  <textarea
                    value={newCampaign.requirements}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, requirements: e.target.value }))}
                    placeholder="e.g. Minimum 10K followers, must be based in Nigeria..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-champagne/20 dark:bg-dark-maroon/40 border border-burgundy/20 dark:border-champagne/10 text-burgundy dark:text-champagne placeholder-burgundy/40 dark:placeholder-champagne/40 focus:outline-none focus:border-burgundy dark:focus:border-champagne transition-all resize-none"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-burgundy/10 dark:border-champagne/10 flex justify-end gap-3 bg-gradient-to-r from-transparent to-champagne/10 dark:to-burgundy/20">
              <button 
                onClick={() => setShowCreateCampaign(false)} 
                className="px-6 py-3 rounded-xl border border-burgundy/20 dark:border-champagne/20 text-burgundy dark:text-champagne font-bold text-sm hover:bg-burgundy/10 dark:hover:bg-champagne/10 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateCampaign}
                disabled={creatingCampaign || !newCampaign.title || !newCampaign.description}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-burgundy to-dark-maroon text-champagne font-bold text-sm hover:from-dark-maroon hover:to-deep-wine transition-all shadow-lg shadow-burgundy/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {creatingCampaign ? (
                  <>
                    <div className="w-4 h-4 border-2 border-champagne/30 border-t-champagne rounded-full animate-spin"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">rocket_launch</span>
                    Launch Campaign
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-[#333] shadow-2xl">
            <div className="sticky top-0 bg-white dark:bg-[#1E1E1E] p-6 border-b border-slate-200 dark:border-[#333] flex items-center justify-between z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Profile</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Update your profile information</p>
              </div>
              <button 
                onClick={() => setShowEditProfile(false)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
              >
                <span className="material-symbols-outlined text-slate-500 dark:text-zinc-400">close</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-4">
                <div className="size-20 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center overflow-hidden ring-2 ring-primary/30">
                  {editProfileData.avatarUrl && editProfileData.avatarUrl !== '/default-avatar.png' ? (
                    <img src={editProfileData.avatarUrl} className="w-full h-full object-cover" alt="Avatar" />
                  ) : (
                    <span className="text-white font-bold text-2xl">{editProfileData.fullName?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Avatar URL</label>
                  <input 
                    type="text" 
                    value={editProfileData.avatarUrl || ''}
                    onChange={(e) => setEditProfileData({ ...editProfileData, avatarUrl: e.target.value })}
                    placeholder="https://example.com/your-photo.jpg"
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input 
                    type="text"
                    value={editProfileData.fullName || ''}
                    onChange={(e) => setEditProfileData({ ...editProfileData, fullName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Handle</label>
                  <input 
                    type="text"
                    value={editProfileData.handle || ''}
                    onChange={(e) => setEditProfileData({ ...editProfileData, handle: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Email</label>
                  <input 
                    type="email"
                    value={editProfileData.email || ''}
                    onChange={(e) => setEditProfileData({ ...editProfileData, email: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Location</label>
                  <select
                    value={editProfileData.location || 'Nigeria'}
                    onChange={(e) => setEditProfileData({ ...editProfileData, location: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                  >
                    <option value="Nigeria">Nigeria</option>
                    <option value="Kenya">Kenya</option>
                    <option value="South Africa">South Africa</option>
                    <option value="Ghana">Ghana</option>
                    <option value="Botswana">Botswana</option>
                    <option value="Uganda">Uganda</option>
                    <option value="Algeria">Algeria</option>
                    <option value="Morocco">Morocco</option>
                  </select>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Bio</label>
                <textarea 
                  value={editProfileData.bio || ''}
                  onChange={(e) => setEditProfileData({ ...editProfileData, bio: e.target.value })}
                  rows={3}
                  placeholder="Tell brands about yourself..."
                  className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              {/* Languages */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-2">Languages</label>
                <input 
                  type="text"
                  value={editProfileData.languages || ''}
                  onChange={(e) => setEditProfileData({ ...editProfileData, languages: e.target.value })}
                  placeholder="English, French, Swahili..."
                  className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                />
              </div>

              {/* Social Platforms */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-3">Connected Platforms</label>
                <div className="space-y-3">
                  {['instagram', 'tiktok', 'youtube', 'twitter'].map(platform => {
                    const platformData = editProfileData.platforms?.[platform] || {};
                    const hasData = platformData.handle || platformData.followers;
                    return (
                      <div key={platform} className={`p-4 rounded-xl border ${hasData ? 'border-primary/30 bg-primary/5' : 'border-slate-200 dark:border-[#333] bg-slate-50 dark:bg-[#121212]'} transition-all`}>
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-lg">
                            {platform === 'instagram' ? '📸' : platform === 'tiktok' ? '🎵' : platform === 'youtube' ? '▶️' : '🐦'}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">{platform}</span>
                          {platformData.verified && (
                            <span className="ml-auto px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">Verified</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <input 
                            type="text"
                            value={platformData.handle || ''}
                            onChange={(e) => setEditProfileData({ 
                              ...editProfileData, 
                              platforms: { 
                                ...editProfileData.platforms, 
                                [platform]: { ...platformData, handle: e.target.value }
                              }
                            })}
                            placeholder="@username"
                            className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#444] rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                          />
                          <input 
                            type="text"
                            value={platformData.followers || ''}
                            onChange={(e) => setEditProfileData({ 
                              ...editProfileData, 
                              platforms: { 
                                ...editProfileData.platforms, 
                                [platform]: { ...platformData, followers: e.target.value }
                              }
                            })}
                            placeholder="Followers"
                            className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#444] rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Portfolio Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Portfolio Items</label>
                  <button
                    type="button"
                    onClick={() => setEditProfileData({
                      ...editProfileData,
                      portfolio: [...(editProfileData.portfolio || []), { title: '', link: '', type: 'link', description: '' }]
                    })}
                    className="text-xs text-primary font-bold flex items-center gap-1 hover:underline"
                  >
                    <span className="material-symbols-outlined text-sm">add</span>
                    Add Item
                  </button>
                </div>
                <div className="space-y-3">
                  {(editProfileData.portfolio || []).map((item: any, index: number) => (
                    <div key={index} className="p-4 rounded-xl border border-slate-200 dark:border-[#333] bg-slate-50 dark:bg-[#121212]">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">Item {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newPortfolio = [...editProfileData.portfolio];
                            newPortfolio.splice(index, 1);
                            setEditProfileData({ ...editProfileData, portfolio: newPortfolio });
                          }}
                          className="text-rose-500 hover:text-rose-600 p-1"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input 
                          type="text"
                          value={item.title || ''}
                          onChange={(e) => {
                            const newPortfolio = [...editProfileData.portfolio];
                            newPortfolio[index] = { ...newPortfolio[index], title: e.target.value };
                            setEditProfileData({ ...editProfileData, portfolio: newPortfolio });
                          }}
                          placeholder="Title"
                          className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#444] rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                        />
                        <select
                          value={item.type || 'link'}
                          onChange={(e) => {
                            const newPortfolio = [...editProfileData.portfolio];
                            newPortfolio[index] = { ...newPortfolio[index], type: e.target.value };
                            setEditProfileData({ ...editProfileData, portfolio: newPortfolio });
                          }}
                          className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#444] rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                        >
                          <option value="link">Link</option>
                          <option value="video">Video</option>
                          <option value="image">Image</option>
                        </select>
                      </div>
                      <input 
                        type="text"
                        value={item.link || ''}
                        onChange={(e) => {
                          const newPortfolio = [...editProfileData.portfolio];
                          newPortfolio[index] = { ...newPortfolio[index], link: e.target.value };
                          setEditProfileData({ ...editProfileData, portfolio: newPortfolio });
                        }}
                        placeholder="URL (https://...)"
                        className="w-full bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#444] rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all"
                      />
                    </div>
                  ))}
                  {(!editProfileData.portfolio || editProfileData.portfolio.length === 0) && (
                    <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-[#444] text-center">
                      <span className="material-symbols-outlined text-3xl text-slate-300 dark:text-zinc-700 mb-2 block">photo_library</span>
                      <p className="text-sm text-slate-500 dark:text-zinc-500">No portfolio items yet</p>
                      <p className="text-xs text-slate-400 dark:text-zinc-600 mt-1">Add links to your best work</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-[#1E1E1E] p-6 border-t border-slate-200 dark:border-[#333] flex justify-end gap-3">
              <button 
                onClick={() => setShowEditProfile(false)}
                className="px-6 py-3 rounded-xl border border-slate-200 dark:border-[#333] text-slate-600 dark:text-zinc-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveExtendedProfile}
                disabled={savingProfile}
                className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {savingProfile ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">check</span>
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, trend, trendUp, icon, color = 'primary' }: any) => {
  const iconColors: any = {
    primary: 'text-primary',
    orange: 'text-orange-600 dark:text-orange-500',
    purple: 'text-purple-600 dark:text-purple-500',
    rose: 'text-rose-600 dark:text-rose-500'
  };
  const borderColors: any = {
    primary: 'dark:border-primary/30',
    orange: 'dark:border-orange-500/30',
    purple: 'dark:border-purple-500/30',
    rose: 'dark:border-rose-500/30'
  };
  return (
    <div className={`glass-card p-4 sm:p-6 rounded-xl sm:rounded-2xl relative overflow-hidden group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors text-left bg-white dark:bg-surface-card/40 shadow-sm border border-slate-200 ${borderColors[color]}`}>
      <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-5 dark:opacity-10 group-hover:opacity-20 transition-opacity">
        <span className={`material-symbols-outlined text-4xl sm:text-6xl ${iconColors[color]}`}>{icon}</span>
      </div>
      <div className="flex justify-between items-start mb-3 sm:mb-6 relative z-10">
        <div className={`bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/20 p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-slate-500 dark:text-text-secondary group-hover:${iconColors[color]} transition-colors shadow-sm`}>
          <span className="material-symbols-outlined text-[16px] sm:text-[20px]">{icon}</span>
        </div>
        {trend && (
          <span className={`${trendUp === undefined ? 'text-slate-400' : trendUp ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20'} text-[10px] sm:text-xs font-bold border px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full flex items-center gap-1 shadow-sm`}>
            {trendUp !== undefined && <span className="material-symbols-outlined text-[12px] sm:text-[14px]">{trendUp ? 'trending_up' : 'trending_down'}</span>} {trend}
          </span>
        )}
      </div>
      <div className="relative z-10">
        <h3 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-0.5 sm:mb-1">{value}</h3>
        <p className="text-slate-500 dark:text-text-secondary text-xs sm:text-sm font-medium">{label}</p>
      </div>
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/10 dark:bg-primary/20 rounded-full blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </div>
  );
};

const ProposalItem = ({ name, bid, campaign, time, seed }: any) => (
  <div className="flex gap-4 items-center group p-3 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all cursor-pointer">
    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name || seed)}&background=7e1122&color=fff&size=100`} className="size-10 rounded-full border border-slate-200 dark:border-white/10 shrink-0 object-cover" alt={name} />
    <div className="overflow-hidden">
      <p className="text-sm text-slate-900 dark:text-white font-bold leading-snug truncate">{name} <span className="text-primary font-medium text-xs ml-1">{bid} bid</span></p>
      <p className="text-[11px] text-slate-500 dark:text-text-secondary mt-0.5 truncate font-medium">{campaign}</p>
    </div>
    <span className="ml-auto text-[10px] text-slate-400 dark:text-text-secondary shrink-0">{time}</span>
  </div>
);

const ActivityItem = ({ icon, title, time, color }: any) => (
  <div className="flex gap-4 items-start group cursor-pointer">
    <div className={`bg-slate-100 dark:bg-surface-dark border border-slate-200 dark:border-white/10 p-2.5 rounded-xl ${color} shrink-0 shadow-sm group-hover:border-slate-300 dark:group-hover:border-white/20 transition-colors`}>
      <span className="material-symbols-outlined text-sm">{icon}</span>
    </div>
    <div className="text-left">
      <p className="text-sm text-slate-900 dark:text-white font-medium leading-snug">{title}</p>
      <p className="text-xs text-slate-400 dark:text-text-secondary mt-1.5 font-medium">{time}</p>
    </div>
  </div>
);

const RecommendationCard = ({ name, loc, score, tags, seed }: any) => (
  <div className="glass-card rounded-2xl p-6 hover:border-primary/40 transition-all group flex flex-col items-center text-center relative cursor-pointer bg-white dark:bg-surface-card/40 border border-slate-200 dark:border-white/5 shadow-sm">
    <div className="relative mb-4">
      <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name || seed)}&background=560B18&color=F2E5C6&size=200&bold=true`} className="size-20 rounded-full border-2 border-white dark:border-surface-card shadow-lg ring-2 ring-transparent group-hover:ring-primary/50 transition-all object-cover" alt={name} />
      <div className="absolute bottom-0 right-0 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white dark:border-surface-card shadow-md">{score}</div>
    </div>
    <h4 className="text-slate-900 dark:text-white font-bold text-lg">{name}</h4>
    <p className="text-slate-400 dark:text-text-secondary text-xs mb-4 flex items-center gap-1">
      <span className="material-symbols-outlined text-[12px]">location_on</span> {loc}
    </p>
    <div className="flex gap-2 mb-6 justify-center flex-wrap">
      {tags.map((tag: string) => (
        <span key={tag} className="text-[9px] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-text-secondary px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">{tag}</span>
      ))}
    </div>
    <button className="w-full py-2.5 bg-slate-900 dark:bg-white/5 hover:bg-primary text-white dark:text-slate-900 dark:hover:text-white text-xs font-bold rounded-xl transition-all shadow-sm">
      View Profile
    </button>
  </div>
);

const AdminInput = ({ label, value, onChange }: any) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-slate-500 dark:text-zinc-500 tracking-widest ml-4">{label}</span>
    <input 
      type="text" 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#333] rounded-xl p-4 text-slate-900 dark:text-white text-sm focus:border-primary outline-none transition-all placeholder-slate-300 dark:placeholder-zinc-800 shadow-sm"
    />
  </label>
);