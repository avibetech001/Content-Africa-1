
import React, { useContext, useState, useEffect, useMemo, useRef } from 'react';
import { ThemeContext } from '../App';
import gsap from 'gsap';
import { ImageWithFallback } from './ImageWithFallback';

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
        : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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

async function adminFetch(endpoint: string, options?: RequestInit) {
  const response = await fetch(`/api/admin${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message);
  }
  return response.json();
}

interface Course {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: string;
  level: string;
  category: string;
  instructor: string;
  lessons: number;
  isPublished: boolean;
  status?: 'pending' | 'approved' | 'rejected';
  createdById?: string;
  reviewedById?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export const AdminDashboard: React.FC = () => {
  const { branding, updateBranding, siteContent, updateSiteContent, setView, logout, userName, isDark, toggleTheme } = useContext(ThemeContext);
  const [activeTab, setTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [stats, setStats] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<any[]>([]);
  const [moderationQueue, setModerationQueue] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userFilter, setUserFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [selectedDossier, setSelectedDossier] = useState<any>(null);
  const [editingDossier, setEditingDossier] = useState<any>(null);
  const [dossierSaving, setDossierSaving] = useState(false);
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);

  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [usersByStatus, setUsersByStatus] = useState<any[]>([]);
  const [kycUsers, setKycUsers] = useState<any[]>([]);
  const [kycFilter, setKycFilter] = useState('pending');
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketFilter, setTicketFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketReplyText, setTicketReplyText] = useState('');
  const [systemSettingsData, setSystemSettingsData] = useState<any[]>([]);
  const [notificationForm, setNotificationForm] = useState({ title: '', message: '', recipientFilter: 'all', recipientRole: '' });
  const [reports, setReports] = useState<any>(null);
  const [actionReason, setActionReason] = useState('');
  const [actionModal, setActionModal] = useState<{ type: string; userId: string; userName: string } | null>(null);

  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainRef.current) {
      gsap.fromTo(mainRef.current, 
        { opacity: 0, y: 20 }, 
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
      );
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const data = await adminFetch('/stats');
      setStats(data);
    } catch (err: any) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await adminFetch(`/users?role=${userFilter}&search=${userSearch}`);
      setAllUsers(data);
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
    }
  };

  const fetchCampaigns = async () => {
    try {
      const data = await adminFetch(`/campaigns?status=${campaignFilter}`);
      setAllCampaigns(data);
    } catch (err: any) {
      console.error('Failed to fetch campaigns:', err);
    }
  };

  const fetchModeration = async () => {
    try {
      const data = await adminFetch('/moderation?status=pending');
      setModerationQueue(data);
    } catch (err: any) {
      console.error('Failed to fetch moderation:', err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const data = await adminFetch('/audit-logs?limit=50');
      setAuditLogs(data);
    } catch (err: any) {
      console.error('Failed to fetch audit logs:', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const data = await adminFetch('/analytics/overview');
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to fetch analytics:', err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const data = await adminFetch('/payments');
      setTransactions(data);
    } catch (err: any) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const fetchCourses = async () => {
    try {
      const data = await adminFetch('/courses');
      const mappedCourses = data.map((c: any) => ({
        id: c.id,
        title: c.title,
        description: c.description || '',
        image: c.image || '',
        duration: c.duration || '',
        level: c.level || 'Beginner',
        category: c.category || '',
        instructor: c.instructor,
        lessons: parseInt(c.lessons) || 0,
        isPublished: c.isPublished || c.is_published || false,
        status: c.status || 'pending',
        createdById: c.createdById || c.created_by_id,
        reviewedById: c.reviewedById || c.reviewed_by_id,
        reviewedAt: c.reviewedAt || c.reviewed_at,
        rejectionReason: c.rejectionReason || c.rejection_reason
      }));
      setCourses(mappedCourses);
    } catch (err: any) {
      console.error('Failed to fetch courses:', err);
    }
  };

  const fetchUsersByStatus = async (status: string) => {
    try {
      const data = await adminFetch(`/users/by-status/${status}`);
      setUsersByStatus(data);
    } catch (err: any) {
      console.error('Failed to fetch users by status:', err);
    }
  };

  const fetchKycUsers = async (status: string) => {
    try {
      const data = await adminFetch(`/kyc/by-status/${status}`);
      setKycUsers(data);
    } catch (err: any) {
      console.error('Failed to fetch KYC users:', err);
    }
  };

  const fetchTickets = async (status?: string) => {
    try {
      const endpoint = status && status !== 'all' ? `/tickets?status=${status}` : '/tickets';
      const data = await adminFetch(endpoint);
      setTickets(data);
    } catch (err: any) {
      console.error('Failed to fetch tickets:', err);
    }
  };

  const fetchTicketDetails = async (ticketId: string) => {
    try {
      const data = await adminFetch(`/tickets/${ticketId}`);
      setSelectedTicket(data);
    } catch (err: any) {
      console.error('Failed to fetch ticket details:', err);
    }
  };

  const fetchSystemSettings = async () => {
    try {
      const data = await adminFetch('/system-settings');
      setSystemSettingsData(data);
    } catch (err: any) {
      console.error('Failed to fetch system settings:', err);
    }
  };

  const fetchReports = async () => {
    try {
      const [platform, creators, brands, revenue] = await Promise.all([
        adminFetch('/reports/platform'),
        adminFetch('/reports/creators'),
        adminFetch('/reports/brands'),
        adminFetch('/reports/revenue')
      ]);
      setReports({ platform, creators, brands, revenue });
    } catch (err: any) {
      console.error('Failed to fetch reports:', err);
    }
  };

  const handleUserStatusAction = async (userId: string, action: 'suspend' | 'ban' | 'activate') => {
    try {
      await adminFetch(`/users/${userId}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason: actionReason }),
      });
      await fetchUsersByStatus(userStatusFilter);
      await fetchStats();
      setActionModal(null);
      setActionReason('');
    } catch (err) {
      console.error(`Failed to ${action} user:`, err);
    }
  };

  const handleKycAction = async (userId: string, action: 'approve' | 'reject') => {
    try {
      await adminFetch(`/kyc/${userId}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason: actionReason }),
      });
      await fetchKycUsers(kycFilter);
      await fetchStats();
      setActionModal(null);
      setActionReason('');
    } catch (err) {
      console.error(`Failed to ${action} KYC:`, err);
    }
  };

  const handleTicketReply = async () => {
    if (!selectedTicket || !ticketReplyText.trim()) return;
    try {
      await adminFetch(`/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message: ticketReplyText }),
      });
      await fetchTicketDetails(selectedTicket.id);
      setTicketReplyText('');
    } catch (err) {
      console.error('Failed to reply to ticket:', err);
    }
  };

  const handleTicketStatusChange = async (ticketId: string, status: string) => {
    try {
      await adminFetch(`/tickets/${ticketId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      await fetchTickets(ticketFilter);
      if (selectedTicket?.id === ticketId) {
        await fetchTicketDetails(ticketId);
      }
    } catch (err) {
      console.error('Failed to update ticket status:', err);
    }
  };

  const handleSendBulkNotification = async () => {
    if (!notificationForm.title || !notificationForm.message) return;
    try {
      await adminFetch('/notifications/send-bulk', {
        method: 'POST',
        body: JSON.stringify(notificationForm),
      });
      alert('Notifications sent successfully!');
      setNotificationForm({ title: '', message: '', recipientFilter: 'all', recipientRole: '' });
    } catch (err) {
      console.error('Failed to send notifications:', err);
      alert('Failed to send notifications');
    }
  };

  const handleSaveSystemSetting = async (key: string, value: any, category: string) => {
    try {
      await adminFetch(`/system-settings/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ value, category }),
      });
      await fetchSystemSettings();
    } catch (err) {
      console.error('Failed to save system setting:', err);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchCampaigns(),
        fetchModeration(),
        fetchAnalytics(),
        fetchTransactions(),
        fetchAuditLogs(),
        fetchCourses()
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [userFilter, userSearch]);

  useEffect(() => {
    fetchCampaigns();
  }, [campaignFilter]);

  const handleUpdateUser = async (userId: string, updates: any) => {
    try {
      await adminFetch(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      await fetchUsers();
      setEditingUser(null);
    } catch (err) {
      console.error('Failed to update user:', err);
    }
  };

  const handleVerifyUser = async (userId: string) => {
    await handleUpdateUser(userId, { isVerified: true });
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await adminFetch(`/users/${userId}`, { method: 'DELETE' });
      await fetchUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const handleModerationAction = async (itemId: string, action: 'approved' | 'rejected') => {
    try {
      await adminFetch(`/moderation/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: action }),
      });
      await fetchModeration();
    } catch (err) {
      console.error('Failed to update moderation item:', err);
    }
  };

  const handleSaveDossier = async () => {
    if (!editingDossier) return;
    setDossierSaving(true);
    try {
      await adminFetch(`/users/${editingDossier.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          bio: editingDossier.bio,
          location: editingDossier.location,
          specialization: editingDossier.specialization,
          languages: editingDossier.languages,
          website: editingDossier.website,
          extendedData: editingDossier.extendedData
        }),
      });
      await fetchUsers();
      setEditingDossier(null);
      setSelectedDossier(null);
    } catch (err) {
      console.error('Failed to save dossier:', err);
      alert('Failed to save changes. Please try again.');
    } finally {
      setDossierSaving(false);
    }
  };

  const handleSaveCourse = async (course: Course) => {
    try {
      if (editingCourse?.id && !editingCourse.id.startsWith('new-')) {
        await adminFetch(`/courses/${course.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(course)
        });
      } else {
        await adminFetch('/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(course)
        });
      }
      await fetchCourses();
      setShowCourseModal(false);
      setEditingCourse(null);
    } catch (err) {
      console.error('Failed to save course:', err);
      alert('Failed to save course. Please try again.');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (confirm('Are you sure you want to delete this course?')) {
      try {
        await adminFetch(`/courses/${courseId}`, { method: 'DELETE' });
        await fetchCourses();
      } catch (err) {
        console.error('Failed to delete course:', err);
        alert('Failed to delete course. Please try again.');
      }
    }
  };

  const handleApproveCourse = async (courseId: string) => {
    try {
      await adminFetch(`/courses/${courseId}/approve`, { method: 'POST' });
      await fetchCourses();
    } catch (err) {
      console.error('Failed to approve course:', err);
      alert('Failed to approve course. Please try again.');
    }
  };

  const handleRejectCourse = async (courseId: string) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason !== null) {
      try {
        await adminFetch(`/courses/${courseId}/reject`, { 
          method: 'POST',
          body: JSON.stringify({ reason })
        });
        await fetchCourses();
      } catch (err) {
        console.error('Failed to reject course:', err);
        alert('Failed to reject course. Please try again.');
      }
    }
  };

  const creatorUsers = useMemo(() => allUsers.filter(u => u.role === 'creator').map(u => ({
    ...u,
    fullName: u.fullName || u.full_name || '',
    avatarUrl: u.avatarUrl || u.avatar_url || '',
    isVerified: u.isVerified || u.is_verified || false,
    extendedData: u.extendedData || u.extended_data || {}
  })), [allUsers]);

  const brandUsers = useMemo(() => allUsers.filter(u => u.role === 'brand').map(u => ({
    ...u,
    fullName: u.fullName || u.full_name || '',
    avatarUrl: u.avatarUrl || u.avatar_url || '',
    isVerified: u.isVerified || u.is_verified || false,
    extendedData: u.extendedData || u.extended_data || {}
  })), [allUsers]);

  const menuItems = [
    { icon: 'dashboard', label: 'Dashboard', id: 'dashboard' },
    { icon: 'group', label: 'Users', id: 'users', badge: String(stats?.users?.total || 0) },
    { icon: 'manage_accounts', label: 'User Status', id: 'user-status', badge: stats?.users?.suspended > 0 || stats?.users?.banned > 0 ? String((stats?.users?.suspended || 0) + (stats?.users?.banned || 0)) : undefined },
    { icon: 'verified_user', label: 'KYC Verification', id: 'kyc', badge: stats?.users?.kycPending > 0 ? String(stats.users.kycPending) : undefined },
    { icon: 'person', label: 'Creator Dossiers', id: 'creator-dossiers', badge: String(creatorUsers.length) },
    { icon: 'storefront', label: 'Brand Dossiers', id: 'brand-dossiers', badge: String(brandUsers.length) },
    { icon: 'campaign', label: 'Campaigns', id: 'campaigns' },
    { icon: 'support_agent', label: 'Support Tickets', id: 'tickets', badge: stats?.tickets?.open > 0 ? String(stats.tickets.open) : undefined },
    { icon: 'notifications', label: 'Notifications', id: 'notifications' },
    { icon: 'shield', label: 'Moderation', id: 'moderation', badge: stats?.moderation?.pending > 0 ? String(stats.moderation.pending) : undefined },
    { icon: 'school', label: 'Courses', id: 'courses', badge: String(courses.length) },
    { icon: 'payments', label: 'Payments', id: 'payments' },
    { icon: 'bar_chart', label: 'Reports', id: 'reports' },
    { icon: 'analytics', label: 'Analytics', id: 'analytics' },
    { divider: true },
    { icon: 'edit_note', label: 'Site Content', id: 'content' },
    { icon: 'palette', label: 'Branding', id: 'branding' },
    { icon: 'tune', label: 'System Settings', id: 'system-settings' },
    { icon: 'settings', label: 'Settings', id: 'settings' },
    { icon: 'history', label: 'Audit Logs', id: 'audit' },
  ];

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-slate-200 dark:border-white/10 border-t-primary rounded-full animate-spin"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6 text-center">
          <span className="material-symbols-outlined text-red-500 text-4xl mb-3 block">error</span>
          <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
          <button onClick={fetchAllData} className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-bold hover:bg-red-600 transition-colors">
            Try Again
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Users" value={stats?.users?.total || 0} icon="group" color="primary" />
              <StatCard label="Active Campaigns" value={stats?.campaigns?.active || 0} icon="campaign" color="orange" />
              <StatCard label="Total Revenue" value={`$${parseFloat(stats?.payments?.totalAmount || 0).toLocaleString()}`} icon="payments" color="purple" />
              <StatCard label="Pending Reviews" value={stats?.moderation?.pending || 0} icon="pending" color="rose" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <Card title="User Distribution" subtitle="Breakdown by role" className="xl:col-span-2">
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.users?.creators || 0}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">Creators</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.users?.brands || 0}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">Brands</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.users?.admins || 0}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">Admins</p>
                  </div>
                </div>
              </Card>

              <Card title="Quick Actions" subtitle="Common tasks">
                <div className="space-y-2 mt-4">
                  <button onClick={() => setTab('users')} className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-left">
                    <span className="material-symbols-outlined text-primary">person_add</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-white">Manage Users</span>
                  </button>
                  <button onClick={() => setTab('moderation')} className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-left">
                    <span className="material-symbols-outlined text-amber-500">shield</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-white">Review Moderation Queue</span>
                  </button>
                  <button onClick={() => setTab('content')} className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-left">
                    <span className="material-symbols-outlined text-purple-500">edit_note</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-white">Edit Site Content</span>
                  </button>
                </div>
              </Card>
            </div>

            <Card title="Recent Activity" subtitle="Latest platform events">
              <div className="mt-4 space-y-3">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-lg">history</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{log.action}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">{log.targetType} • {new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <p className="text-center text-slate-500 dark:text-zinc-400 py-4">No recent activity</p>
                )}
              </div>
            </Card>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                {['all', 'creator', 'brand', 'admin'].map(role => (
                  <button 
                    key={role}
                    onClick={() => setUserFilter(role)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      userFilter === role 
                        ? 'bg-primary text-white' 
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {role === 'all' ? 'All Users' : role.charAt(0).toUpperCase() + role.slice(1) + 's'}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-64">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-slate-400 text-lg">search</span>
                </span>
                <input 
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-surface-card border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10">
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">User</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Role</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Joined</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {allUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <ImageWithFallback 
                              src={user.avatarUrl || user.avatar_url} 
                              alt={user.fullName || user.full_name}
                              className="size-10 rounded-full object-cover border border-slate-200 dark:border-white/10"
                            />
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">{user.fullName || user.full_name}</p>
                              <p className="text-xs text-slate-500 dark:text-zinc-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                            user.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                            user.role === 'brand' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          {(user.isVerified || user.is_verified) ? (
                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                              <span className="material-symbols-outlined text-sm">verified</span> Verified
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs font-medium">Unverified</span>
                          )}
                        </td>
                        <td className="py-4 pr-4 text-sm text-slate-500 dark:text-zinc-400">
                          {new Date(user.createdAt || user.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex gap-2 justify-end">
                            {!(user.isVerified || user.is_verified) && (
                              <button 
                                onClick={() => handleVerifyUser(user.id)}
                                className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                                title="Verify user"
                              >
                                <span className="material-symbols-outlined text-lg">check_circle</span>
                              </button>
                            )}
                            <button 
                              onClick={() => setEditingUser(user)}
                              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                              title="Edit user"
                            >
                              <span className="material-symbols-outlined text-lg">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id)}
                              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Delete user"
                            >
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );

      case 'creator-dossiers':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Creator Dossiers</h2>
                <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">Comprehensive profiles for all registered creators</p>
              </div>
              <div className="flex gap-3">
                <StatCard label="Total Creators" value={creatorUsers.length} icon="person" color="primary" mini />
                <StatCard label="Verified" value={creatorUsers.filter(c => c.isVerified).length} icon="verified" color="emerald" mini />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {creatorUsers.map((creator) => {
                const extData = creator.extendedData || {};
                const socialStats = extData.socialStats || {};
                const totalFollowers = (socialStats.instagram || 0) + (socialStats.tiktok || 0) + (socialStats.youtube || 0) + (socialStats.twitter || 0);
                return (
                  <div 
                    key={creator.id} 
                    onClick={() => setSelectedDossier({ ...creator, type: 'creator' })}
                    className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden cursor-pointer hover:border-primary/30 hover:shadow-lg transition-all group"
                  >
                    <div className="h-20 bg-gradient-to-r from-primary/20 to-primary/5 relative">
                      {creator.isVerified && (
                        <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">verified</span> Verified
                        </span>
                      )}
                    </div>
                    <div className="px-5 pb-5 -mt-10">
                      <ImageWithFallback 
                        src={creator.avatarUrl} 
                        alt={creator.fullName}
                        className="size-20 rounded-2xl object-cover border-4 border-white dark:border-[#1a1a1a] shadow-lg"
                      />
                      <div className="mt-3">
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{creator.fullName}</h3>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">{creator.handle || `@${creator.email?.split('@')[0]}`}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400 text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">location_on</span>
                          {creator.location || 'N/A'}
                        </span>
                        <span className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full">
                          {creator.specialization || 'Creator'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-white/5">
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{totalFollowers > 0 ? (totalFollowers >= 1000 ? `${(totalFollowers / 1000).toFixed(1)}K` : totalFollowers) : '-'}</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Followers</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{extData.engagementRate || '-'}%</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Engagement</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{extData.completedCampaigns || 0}</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Campaigns</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedDossier?.type === 'creator' && (
              <CreatorDossierModal 
                creator={selectedDossier}
                campaigns={allCampaigns.filter(c => c.creatorId === selectedDossier.id)}
                transactions={transactions.filter(t => t.toProfileId === selectedDossier.id)}
                onClose={() => { setSelectedDossier(null); setEditingDossier(null); }}
                onEdit={() => setEditingDossier({...selectedDossier})}
                editingDossier={editingDossier}
                setEditingDossier={setEditingDossier}
                onSave={handleSaveDossier}
                saving={dossierSaving}
              />
            )}
          </div>
        );

      case 'brand-dossiers':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Brand Dossiers</h2>
                <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">Comprehensive profiles for all registered brands</p>
              </div>
              <div className="flex gap-3">
                <StatCard label="Total Brands" value={brandUsers.length} icon="storefront" color="blue" mini />
                <StatCard label="Verified" value={brandUsers.filter(b => b.isVerified).length} icon="verified" color="emerald" mini />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {brandUsers.map((brand) => {
                const extData = brand.extendedData || {};
                const brandCampaigns = allCampaigns.filter(c => c.brandId === brand.id);
                const totalSpend = transactions.filter(t => t.fromProfileId === brand.id).reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
                return (
                  <div 
                    key={brand.id} 
                    onClick={() => setSelectedDossier({ ...brand, type: 'brand' })}
                    className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden cursor-pointer hover:border-blue-500/30 hover:shadow-lg transition-all group"
                  >
                    <div className="h-20 bg-gradient-to-r from-blue-500/20 to-blue-500/5 relative">
                      {brand.isVerified && (
                        <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">verified</span> Verified
                        </span>
                      )}
                    </div>
                    <div className="px-5 pb-5 -mt-10">
                      <ImageWithFallback 
                        src={brand.avatarUrl} 
                        alt={brand.fullName}
                        className="size-20 rounded-2xl object-cover border-4 border-white dark:border-[#1a1a1a] shadow-lg"
                      />
                      <div className="mt-3">
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{brand.fullName}</h3>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">{brand.email}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400 text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">location_on</span>
                          {brand.location || 'N/A'}
                        </span>
                        <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs px-2.5 py-1 rounded-full">
                          {extData.industry || 'Brand'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-white/5">
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{brandCampaigns.length}</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Campaigns</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">${totalSpend >= 1000 ? `${(totalSpend / 1000).toFixed(1)}K` : totalSpend.toFixed(0)}</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Spent</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{extData.creatorPartnerships || 0}</p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Partners</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedDossier?.type === 'brand' && (
              <BrandDossierModal 
                brand={selectedDossier}
                campaigns={allCampaigns.filter(c => c.brandId === selectedDossier.id)}
                transactions={transactions.filter(t => t.fromProfileId === selectedDossier.id)}
                onClose={() => { setSelectedDossier(null); setEditingDossier(null); }}
                onEdit={() => setEditingDossier({...selectedDossier})}
                editingDossier={editingDossier}
                setEditingDossier={setEditingDossier}
                onSave={handleSaveDossier}
                saving={dossierSaving}
              />
            )}
          </div>
        );

      case 'campaigns':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex gap-2 flex-wrap">
              {['all', 'active', 'draft', 'completed', 'paused'].map(status => (
                <button 
                  key={status}
                  onClick={() => setCampaignFilter(status)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    campaignFilter === status 
                      ? 'bg-primary text-white' 
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {status === 'all' ? 'All Campaigns' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {allCampaigns.map((campaign) => (
                <Card key={campaign.id} className="hover:border-primary/30 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-slate-900 dark:text-white">{campaign.title}</h3>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                      campaign.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                      campaign.status === 'draft' ? 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400' :
                      campaign.status === 'completed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                      'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                    }`}>
                      {campaign.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 line-clamp-2 mb-4">{campaign.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400 dark:text-zinc-500">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">payments</span>
                      ${parseFloat(campaign.budget || 0).toLocaleString()}
                    </span>
                    <span>{new Date(campaign.createdAt || campaign.created_at).toLocaleDateString()}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'moderation':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="Pending" value={stats?.moderation?.pending || 0} icon="pending" color="amber" />
              <StatCard label="Approved" value={stats?.moderation?.approved || 0} icon="check_circle" color="emerald" />
              <StatCard label="Rejected" value={stats?.moderation?.rejected || 0} icon="cancel" color="rose" />
            </div>

            <Card title="Moderation Queue" subtitle="Items pending review">
              <div className="space-y-4 mt-4">
                {moderationQueue.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-3 block">verified</span>
                    <p className="text-slate-500 dark:text-zinc-400">No items pending moderation</p>
                  </div>
                ) : (
                  moderationQueue.map((item) => (
                    <div key={item.id} className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{item.targetType}: {item.targetId}</p>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">{item.reason || 'No reason specified'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleModerationAction(item.id, 'approved')}
                          className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-bold hover:bg-emerald-600 transition-colors"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleModerationAction(item.id, 'rejected')}
                          className="px-4 py-2 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 rounded-lg text-sm font-bold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );

      case 'courses':
        const pendingCourses = courses.filter(c => c.status === 'pending');
        const approvedCourses = courses.filter(c => c.status === 'approved');
        const rejectedCourses = courses.filter(c => c.status === 'rejected');
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-wrap gap-3">
                <StatCard label="Total" value={courses.length} icon="school" color="primary" mini />
                <StatCard label="Pending Review" value={pendingCourses.length} icon="pending" color="amber" mini />
                <StatCard label="Approved" value={approvedCourses.length} icon="check_circle" color="emerald" mini />
                <StatCard label="Rejected" value={rejectedCourses.length} icon="cancel" color="rose" mini />
              </div>
              <button 
                onClick={() => { setEditingCourse({ id: `new-${Date.now()}`, title: '', description: '', image: '', duration: '', level: 'Beginner', category: '', instructor: '', lessons: 0, isPublished: false, status: 'pending' }); setShowCourseModal(true); }}
                className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Add Course
              </button>
            </div>

            {pendingCourses.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-amber-600 dark:text-amber-400">pending</span>
                  <h3 className="font-bold text-amber-800 dark:text-amber-300">Courses Pending Review ({pendingCourses.length})</h3>
                </div>
                <p className="text-sm text-amber-700 dark:text-amber-400 mb-4">These courses need to be reviewed and approved before they become visible to creators.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingCourses.map((course) => (
                    <div key={course.id} className="bg-white dark:bg-[#1a1a1a] rounded-xl p-4 border border-amber-200 dark:border-amber-700/20">
                      <div className="flex items-start gap-3">
                        <div className="size-16 bg-slate-100 dark:bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0">
                          {course.image ? (
                            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="material-symbols-outlined text-2xl text-slate-400">school</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white truncate">{course.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 mt-1">{course.description}</p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                            <span>{course.level}</span>
                            <span>|</span>
                            <span>{course.lessons} lessons</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button 
                          onClick={() => handleApproveCourse(course.id)}
                          className="flex-1 py-2 px-3 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">check</span>
                          Approve
                        </button>
                        <button 
                          onClick={() => handleRejectCourse(course.id)}
                          className="flex-1 py-2 px-3 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">close</span>
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((course) => (
                <div key={course.id} className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden hover:border-primary/30 transition-all group">
                  <div className="aspect-video bg-slate-100 dark:bg-zinc-900 relative overflow-hidden">
                    {course.image ? (
                      <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700">school</span>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 flex gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        course.status === 'approved' ? 'bg-emerald-500 text-white' :
                        course.status === 'pending' ? 'bg-amber-500 text-white' :
                        course.status === 'rejected' ? 'bg-red-500 text-white' :
                        'bg-slate-600 text-white'
                      }`}>
                        {course.status === 'approved' ? 'Approved' : 
                         course.status === 'pending' ? 'Pending' :
                         course.status === 'rejected' ? 'Rejected' : 'Draft'}
                      </span>
                      {course.isPublished && course.status === 'approved' && (
                        <span className="bg-blue-500 text-white px-2.5 py-1 rounded-full text-xs font-bold">
                          Live
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1">{course.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 line-clamp-2 mb-3">{course.description}</p>
                    {course.status === 'rejected' && course.rejectionReason && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg p-2 mb-3">
                        <p className="text-xs text-red-600 dark:text-red-400"><strong>Rejection reason:</strong> {course.rejectionReason}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-slate-400 dark:text-zinc-500 mb-4">
                      <span>{course.duration}</span>
                      <span>{course.level}</span>
                      <span>{course.lessons} lessons</span>
                    </div>
                    <div className="flex gap-2">
                      {course.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleApproveCourse(course.id)}
                            className="flex-1 py-2 px-3 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleRejectCourse(course.id)}
                            className="py-2 px-3 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => { setEditingCourse(course); setShowCourseModal(true); }}
                        className={`${course.status !== 'pending' ? 'flex-1' : ''} py-2 px-3 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors`}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(course.id)}
                        className="py-2 px-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-bold transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {showCourseModal && editingCourse && (
              <CourseModal 
                course={editingCourse} 
                onSave={handleSaveCourse} 
                onClose={() => { setShowCourseModal(false); setEditingCourse(null); }} 
              />
            )}
          </div>
        );

      case 'payments':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="Total Revenue" value={`$${parseFloat(stats?.payments?.totalAmount || 0).toLocaleString()}`} icon="account_balance" color="emerald" />
              <StatCard label="Released" value={`$${parseFloat(stats?.payments?.releasedAmount || 0).toLocaleString()}`} icon="check_circle" color="blue" />
              <StatCard label="Pending" value={`$${parseFloat(stats?.payments?.pendingAmount || 0).toLocaleString()}`} icon="schedule" color="amber" />
            </div>

            <Card title="Recent Transactions" subtitle="Payment history">
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10">
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Transaction</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Amount</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                      <th className="pb-4 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="py-4 pr-4">
                          <p className="font-medium text-slate-900 dark:text-white">#{tx.id.slice(0, 8)}</p>
                        </td>
                        <td className="py-4 pr-4 font-bold text-slate-900 dark:text-white">
                          ${parseFloat(tx.amount).toLocaleString()}
                        </td>
                        <td className="py-4 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                            tx.status === 'released' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                            tx.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400'
                          }`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-4 text-sm text-slate-500 dark:text-zinc-400">
                          {new Date(tx.createdAt || tx.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Page Views" value={analyticsData?.pageViews?.toLocaleString() || '0'} icon="visibility" color="primary" />
              <StatCard label="Unique Visitors" value={analyticsData?.uniqueVisitors?.toLocaleString() || '0'} icon="person" color="purple" />
              <StatCard label="Avg. Session" value={analyticsData?.avgSessionDuration || '0m'} icon="schedule" color="orange" />
              <StatCard label="Bounce Rate" value={`${analyticsData?.bounceRate || 0}%`} icon="trending_down" color="rose" />
            </div>

            <Card title="Traffic Overview" subtitle="Last 30 days">
              <div className="h-64 flex items-center justify-center text-slate-400 dark:text-zinc-500">
                <span className="material-symbols-outlined text-5xl mb-2">insights</span>
              </div>
            </Card>
          </div>
        );

      case 'content':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="Hero Section" subtitle="Main landing page content">
              <div className="space-y-4 mt-4">
                <FormInput label="Headline" value={siteContent.heroHeadline || ''} onChange={(v) => updateSiteContent({ heroHeadline: v })} />
                <FormInput label="Subheadline" value={siteContent.heroSubheadline || ''} onChange={(v) => updateSiteContent({ heroSubheadline: v })} textarea />
                <FormInput label="CTA Button Text" value={siteContent.heroCta || ''} onChange={(v) => updateSiteContent({ heroCta: v })} />
              </div>
            </Card>

            <Card title="About Section" subtitle="Platform description">
              <div className="space-y-4 mt-4">
                <FormInput label="Title" value={siteContent.aboutTitle || ''} onChange={(v) => updateSiteContent({ aboutTitle: v })} />
                <FormInput label="Description" value={siteContent.aboutDescription || ''} onChange={(v) => updateSiteContent({ aboutDescription: v })} textarea />
              </div>
            </Card>
          </div>
        );

      case 'branding':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="Color Palette" subtitle="Brand colors">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                <ColorInput label="Primary" value={branding.primaryColor} onChange={(c) => updateBranding({ primaryColor: c })} />
                <ColorInput label="Secondary" value={branding.secondaryColor} onChange={(c) => updateBranding({ secondaryColor: c })} />
                <ColorInput label="Accent" value={branding.accentColor} onChange={(c) => updateBranding({ accentColor: c })} />
                <ColorInput label="Background" value={branding.backgroundColor} onChange={(c) => updateBranding({ backgroundColor: c })} />
              </div>
            </Card>

            <Card title="Typography" subtitle="Font settings">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <FormInput label="Primary Font" value={branding.primaryFont || ''} onChange={(v) => updateBranding({ primaryFont: v })} />
                <FormInput label="Secondary Font" value={branding.secondaryFont || ''} onChange={(v) => updateBranding({ secondaryFont: v })} />
              </div>
            </Card>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="Platform Settings" subtitle="General configuration">
              <div className="space-y-4 mt-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Toggle dark/light theme</p>
                  </div>
                  <button 
                    onClick={toggleTheme}
                    className={`relative w-14 h-7 rounded-full transition-colors ${isDark ? 'bg-primary' : 'bg-slate-200'}`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${isDark ? 'left-8' : 'left-1'}`}></span>
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Maintenance Mode</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Temporarily disable public access</p>
                  </div>
                  <button className="relative w-14 h-7 rounded-full bg-slate-200 dark:bg-white/10">
                    <span className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow"></span>
                  </button>
                </div>
              </div>
            </Card>
          </div>
        );

      case 'audit':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="Audit Logs" subtitle="Administrative action history">
              <div className="space-y-3 mt-4">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary text-lg">history</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white">{log.action}</p>
                      <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">{log.targetType}: {log.targetId}</p>
                      <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        );

      case 'user-status':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-wrap gap-2 mb-4">
              {['all', 'active', 'suspended', 'banned', 'email-unverified', 'mobile-unverified'].map(status => (
                <button
                  key={status}
                  onClick={() => { setUserStatusFilter(status); fetchUsersByStatus(status); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    userStatusFilter === status
                      ? 'bg-primary text-white'
                      : 'bg-white dark:bg-surface-card text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  {status === 'suspended' && stats?.users?.suspended > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 bg-amber-500 text-white text-xs rounded">{stats.users.suspended}</span>
                  )}
                  {status === 'banned' && stats?.users?.banned > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded">{stats.users.banned}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Active Users" value={stats?.users?.active || 0} icon="check_circle" color="emerald" mini />
              <StatCard label="Suspended" value={stats?.users?.suspended || 0} icon="pause_circle" color="amber" mini />
              <StatCard label="Banned" value={stats?.users?.banned || 0} icon="block" color="rose" mini />
              <StatCard label="Email Unverified" value={stats?.users?.emailUnverified || 0} icon="mail" color="blue" mini />
            </div>

            <Card title="Users" subtitle={`Filtered by: ${userStatusFilter}`}>
              <div className="space-y-3 mt-4">
                {usersByStatus.length === 0 ? (
                  <p className="text-slate-500 dark:text-zinc-400 text-center py-8">No users found with this status</p>
                ) : (
                  usersByStatus.map((user) => (
                    <div key={user.id} className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold text-lg">
                        {user.fullName?.charAt(0)?.toUpperCase() || user.full_name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white truncate">{user.fullName || user.full_name}</p>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">{user.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            user.accountStatus === 'banned' || user.account_status === 'banned' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                            user.accountStatus === 'suspended' || user.account_status === 'suspended' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {(user.accountStatus || user.account_status || 'active').toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-zinc-500">{user.role}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {(user.accountStatus === 'active' || user.account_status === 'active' || !user.accountStatus) && (
                          <>
                            <button
                              onClick={() => setActionModal({ type: 'suspend', userId: user.id, userName: user.fullName || user.full_name })}
                              className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
                              title="Suspend User"
                            >
                              <span className="material-symbols-outlined text-lg">pause_circle</span>
                            </button>
                            <button
                              onClick={() => setActionModal({ type: 'ban', userId: user.id, userName: user.fullName || user.full_name })}
                              className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                              title="Ban User"
                            >
                              <span className="material-symbols-outlined text-lg">block</span>
                            </button>
                          </>
                        )}
                        {(user.accountStatus === 'suspended' || user.account_status === 'suspended' || user.accountStatus === 'banned' || user.account_status === 'banned') && (
                          <button
                            onClick={() => handleUserStatusAction(user.id, 'activate')}
                            className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors"
                            title="Activate User"
                          >
                            <span className="material-symbols-outlined text-lg">check_circle</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );

      case 'kyc':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-wrap gap-2 mb-4">
              {['pending', 'approved', 'rejected', 'not_submitted'].map(status => (
                <button
                  key={status}
                  onClick={() => { setKycFilter(status); fetchKycUsers(status); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    kycFilter === status
                      ? 'bg-primary text-white'
                      : 'bg-white dark:bg-surface-card text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  {status === 'pending' && stats?.users?.kycPending > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 bg-amber-500 text-white text-xs rounded">{stats.users.kycPending}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Pending KYC" value={stats?.users?.kycPending || 0} icon="pending" color="amber" mini />
              <StatCard label="Approved" value={stats?.users?.kycApproved || 0} icon="verified" color="emerald" mini />
              <StatCard label="Rejected" value={stats?.users?.kycRejected || 0} icon="cancel" color="rose" mini />
            </div>

            <Card title="KYC Verification Queue" subtitle={`Showing ${kycFilter} requests`}>
              <div className="space-y-3 mt-4">
                {kycUsers.length === 0 ? (
                  <p className="text-slate-500 dark:text-zinc-400 text-center py-8">No KYC requests found</p>
                ) : (
                  kycUsers.map((user) => (
                    <div key={user.id} className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold">
                          {user.fullName?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-slate-900 dark:text-white">{user.fullName || user.full_name}</p>
                          <p className="text-sm text-slate-500 dark:text-zinc-400">{user.email}</p>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                          (user.kycStatus || user.kyc_status) === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                          (user.kycStatus || user.kyc_status) === 'approved' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                          (user.kycStatus || user.kyc_status) === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                          'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400'
                        }`}>
                          {(user.kycStatus || user.kyc_status || 'not submitted').toUpperCase()}
                        </span>
                      </div>
                      {(user.kycStatus === 'pending' || user.kyc_status === 'pending') && (
                        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-white/10">
                          <button
                            onClick={() => handleKycAction(user.id, 'approve')}
                            className="flex-1 py-2 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setActionModal({ type: 'reject-kyc', userId: user.id, userName: user.fullName || user.full_name })}
                            className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        );

      case 'tickets':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-wrap gap-2 mb-4">
              {['all', 'open', 'pending', 'answered', 'closed'].map(status => (
                <button
                  key={status}
                  onClick={() => { setTicketFilter(status); fetchTickets(status); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    ticketFilter === status
                      ? 'bg-primary text-white'
                      : 'bg-white dark:bg-surface-card text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                  {status === 'open' && stats?.tickets?.open > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded">{stats.tickets.open}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Open Tickets" value={stats?.tickets?.open || 0} icon="inbox" color="rose" mini />
              <StatCard label="Pending" value={stats?.tickets?.pending || 0} icon="pending" color="amber" mini />
              <StatCard label="Answered" value={stats?.tickets?.answered || 0} icon="check" color="blue" mini />
              <StatCard label="Closed" value={stats?.tickets?.closed || 0} icon="archive" color="emerald" mini />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card title="Tickets" subtitle="Support requests">
                <div className="space-y-3 mt-4 max-h-[600px] overflow-y-auto">
                  {tickets.length === 0 ? (
                    <p className="text-slate-500 dark:text-zinc-400 text-center py-8">No tickets found</p>
                  ) : (
                    tickets.map((ticket) => (
                      <button
                        key={ticket.id}
                        onClick={() => fetchTicketDetails(ticket.id)}
                        className={`w-full p-4 rounded-xl text-left transition-colors ${
                          selectedTicket?.id === ticket.id
                            ? 'bg-primary/10 border-2 border-primary'
                            : 'bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-slate-900 dark:text-white line-clamp-1">{ticket.subject}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${
                            ticket.status === 'open' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                            ticket.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            ticket.status === 'answered' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1 line-clamp-2">{ticket.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-slate-400 dark:text-zinc-500">{ticket.user?.fullName || ticket.user?.full_name}</span>
                          <span className="text-xs text-slate-400 dark:text-zinc-500">•</span>
                          <span className="text-xs text-slate-400 dark:text-zinc-500">{new Date(ticket.createdAt || ticket.created_at).toLocaleDateString()}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded ml-auto ${
                            ticket.priority === 'urgent' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                            ticket.priority === 'high' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                            'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400'
                          }`}>
                            {ticket.priority}
                          </span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </Card>

              <Card title="Ticket Details" subtitle={selectedTicket ? `#${selectedTicket.id.slice(0, 8)}` : 'Select a ticket'}>
                {selectedTicket ? (
                  <div className="mt-4 space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                      <h4 className="font-bold text-slate-900 dark:text-white">{selectedTicket.subject}</h4>
                      <p className="text-slate-600 dark:text-zinc-400 mt-2">{selectedTicket.description}</p>
                      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-200 dark:border-white/10">
                        <span className="text-sm text-slate-500 dark:text-zinc-400">From: {selectedTicket.user?.fullName || selectedTicket.user?.full_name}</span>
                        <span className="text-sm text-slate-500 dark:text-zinc-400">•</span>
                        <span className="text-sm text-slate-500 dark:text-zinc-400">{selectedTicket.category}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {['pending', 'answered', 'closed'].map(status => (
                        <button
                          key={status}
                          onClick={() => handleTicketStatusChange(selectedTicket.id, status)}
                          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                            selectedTicket.status === status
                              ? 'bg-primary text-white'
                              : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/20'
                          }`}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {selectedTicket.replies?.map((reply: any) => (
                        <div key={reply.id} className={`p-3 rounded-lg ${
                          reply.isAdminReply || reply.is_admin_reply
                            ? 'bg-primary/10 ml-4'
                            : 'bg-slate-50 dark:bg-white/5 mr-4'
                        }`}>
                          <p className="text-sm text-slate-700 dark:text-zinc-300">{reply.message}</p>
                          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                            {reply.user?.fullName || reply.user?.full_name} • {new Date(reply.createdAt || reply.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={ticketReplyText}
                        onChange={(e) => setTicketReplyText(e.target.value)}
                        placeholder="Type your reply..."
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary"
                      />
                      <button
                        onClick={handleTicketReply}
                        disabled={!ticketReplyText.trim()}
                        className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 dark:text-zinc-400 text-center py-12">Select a ticket to view details</p>
                )}
              </Card>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="Send Bulk Notification" subtitle="Notify creators and brands">
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Recipients</label>
                  <div className="flex gap-2 flex-wrap">
                    {['all', 'creators', 'brands'].map(filter => (
                      <button
                        key={filter}
                        onClick={() => setNotificationForm({ ...notificationForm, recipientFilter: filter, recipientRole: filter === 'creators' ? 'creator' : filter === 'brands' ? 'brand' : '' })}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          notificationForm.recipientFilter === filter
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/20'
                        }`}
                      >
                        {filter.charAt(0).toUpperCase() + filter.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Title</label>
                  <input
                    type="text"
                    value={notificationForm.title}
                    onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white"
                    placeholder="Notification title..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Message</label>
                  <textarea
                    value={notificationForm.message}
                    onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-card text-slate-900 dark:text-white h-32 resize-none"
                    placeholder="Notification message..."
                  />
                </div>
                <button
                  onClick={handleSendBulkNotification}
                  disabled={!notificationForm.title || !notificationForm.message}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">send</span>
                  Send Notification
                </button>
              </div>
            </Card>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6 animate-fade-in">
            {!reports ? (
              <div className="text-center py-12">
                <button
                  onClick={fetchReports}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors"
                >
                  Load Reports
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard label="Total Users" value={reports.platform?.users?.totalUsers || 0} icon="group" color="primary" />
                  <StatCard label="Active Users" value={reports.platform?.users?.activeUsers || 0} icon="check_circle" color="emerald" />
                  <StatCard label="Total Campaigns" value={reports.platform?.campaigns?.totalCampaigns || 0} icon="campaign" color="orange" />
                  <StatCard label="Total Volume" value={`$${parseFloat(reports.platform?.payments?.totalVolume || 0).toLocaleString()}`} icon="payments" color="purple" />
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <Card title="Top Creators" subtitle="By earnings">
                    <div className="space-y-3 mt-4">
                      {reports.creators?.slice(0, 5).map((creator: any, i: number) => (
                        <div key={creator.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">{i + 1}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 dark:text-white truncate">{creator.fullName || creator.full_name}</p>
                            <p className="text-xs text-slate-500 dark:text-zinc-400">{creator.completedCampaigns} campaigns</p>
                          </div>
                          <p className="font-bold text-emerald-600 dark:text-emerald-400">${creator.totalEarnings?.toLocaleString() || 0}</p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card title="Top Brands" subtitle="By spending">
                    <div className="space-y-3 mt-4">
                      {reports.brands?.slice(0, 5).map((brand: any, i: number) => (
                        <div key={brand.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
                          <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500 font-bold text-sm">{i + 1}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 dark:text-white truncate">{brand.fullName || brand.full_name}</p>
                            <p className="text-xs text-slate-500 dark:text-zinc-400">{brand.totalCampaigns} campaigns</p>
                          </div>
                          <p className="font-bold text-orange-600 dark:text-orange-400">${brand.totalSpent?.toLocaleString() || 0}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                <Card title="Monthly Revenue" subtitle="Last 12 months">
                  <div className="mt-4">
                    <div className="flex items-end gap-2 h-48">
                      {reports.revenue?.monthlyRevenue?.map((item: any, i: number) => (
                        <div key={i} className="flex-1 flex flex-col items-center">
                          <div
                            className="w-full bg-gradient-to-t from-primary to-primary/60 rounded-t-lg transition-all hover:from-primary/90"
                            style={{ height: `${Math.max(10, (item.amount / Math.max(...reports.revenue.monthlyRevenue.map((r: any) => r.amount || 1))) * 160)}px` }}
                          ></div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 rotate-45 origin-left">{item.month.slice(5)}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-center mt-8 text-2xl font-bold text-slate-900 dark:text-white">
                      Total: ${reports.revenue?.totalRevenue?.toLocaleString() || 0}
                    </p>
                  </div>
                </Card>
              </>
            )}
          </div>
        );

      case 'system-settings':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card title="System Settings" subtitle="Platform configuration">
              <div className="space-y-4 mt-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Maintenance Mode</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Temporarily disable public access</p>
                  </div>
                  <button
                    onClick={() => handleSaveSystemSetting('maintenance_mode', { enabled: !(systemSettingsData.find(s => s.key === 'maintenance_mode')?.value?.enabled) }, 'maintenance')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      systemSettingsData.find(s => s.key === 'maintenance_mode')?.value?.enabled ? 'bg-primary' : 'bg-slate-200 dark:bg-white/10'
                    }`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      systemSettingsData.find(s => s.key === 'maintenance_mode')?.value?.enabled ? 'left-8' : 'left-1'
                    }`}></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">New User Registration</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Allow new users to sign up</p>
                  </div>
                  <button
                    onClick={() => handleSaveSystemSetting('registration_enabled', { enabled: !(systemSettingsData.find(s => s.key === 'registration_enabled')?.value?.enabled ?? true) }, 'general')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      (systemSettingsData.find(s => s.key === 'registration_enabled')?.value?.enabled ?? true) ? 'bg-primary' : 'bg-slate-200 dark:bg-white/10'
                    }`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      (systemSettingsData.find(s => s.key === 'registration_enabled')?.value?.enabled ?? true) ? 'left-8' : 'left-1'
                    }`}></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Email Verification Required</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Require email verification for new accounts</p>
                  </div>
                  <button
                    onClick={() => handleSaveSystemSetting('email_verification_required', { enabled: !(systemSettingsData.find(s => s.key === 'email_verification_required')?.value?.enabled) }, 'security')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      systemSettingsData.find(s => s.key === 'email_verification_required')?.value?.enabled ? 'bg-primary' : 'bg-slate-200 dark:bg-white/10'
                    }`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      systemSettingsData.find(s => s.key === 'email_verification_required')?.value?.enabled ? 'left-8' : 'left-1'
                    }`}></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">KYC Required for Payouts</p>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Require KYC verification before creators can receive payouts</p>
                  </div>
                  <button
                    onClick={() => handleSaveSystemSetting('kyc_required_for_payouts', { enabled: !(systemSettingsData.find(s => s.key === 'kyc_required_for_payouts')?.value?.enabled ?? true) }, 'payment')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      (systemSettingsData.find(s => s.key === 'kyc_required_for_payouts')?.value?.enabled ?? true) ? 'bg-primary' : 'bg-slate-200 dark:bg-white/10'
                    }`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      (systemSettingsData.find(s => s.key === 'kyc_required_for_payouts')?.value?.enabled ?? true) ? 'left-8' : 'left-1'
                    }`}></span>
                  </button>
                </div>
              </div>
            </Card>

            <Card title="Payment Settings" subtitle="Paystack configuration">
              <div className="space-y-4 mt-4">
                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400">check_circle</span>
                    <p className="font-medium text-emerald-700 dark:text-emerald-400">Paystack Connected</p>
                  </div>
                  <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">Payment gateway is configured and active</p>
                </div>
              </div>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0B0F13] font-sans text-slate-900 dark:text-white transition-colors duration-500">
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}

      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white dark:bg-[#0B0F13] border-r border-slate-200 dark:border-white/5 
        flex flex-col flex-shrink-0 z-50 transition-transform duration-300 transform 
        lg:relative lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="h-24 px-8 flex items-center justify-between border-b border-slate-100 dark:border-white/5 shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="relative flex items-center justify-center size-8 rounded-lg overflow-hidden">
              <img src="/logo.png" alt="Content Africa" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col text-left">
              <h1 className="text-slate-900 dark:text-white text-lg font-bold tracking-tight leading-none mb-1">Content Africa</h1>
              <p className="text-slate-400 dark:text-zinc-500 text-[11px] font-medium tracking-wide uppercase">Admin Console</p>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-8 flex flex-col gap-1.5 scrollbar-hide">
          <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-2">Main Menu</p>
          {menuItems.map((item, i) => 
            item.divider ? (
              <div key={i} className="my-4">
                <p className="px-4 text-[10px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-2">Settings</p>
              </div>
            ) : (
              <NavItem 
                key={item.id}
                icon={item.icon!} 
                label={item.label!} 
                active={activeTab === item.id} 
                onClick={() => { 
                  setTab(item.id!); 
                  setMobileMenuOpen(false); 
                  if (item.id === 'analytics') fetchAnalytics(); 
                  if (item.id === 'audit') fetchAuditLogs();
                  if (item.id === 'user-status') fetchUsersByStatus(userStatusFilter);
                  if (item.id === 'kyc') fetchKycUsers(kycFilter);
                  if (item.id === 'tickets') fetchTickets(ticketFilter);
                  if (item.id === 'system-settings') fetchSystemSettings();
                  if (item.id === 'reports') fetchReports();
                }} 
                badge={item.badge}
              />
            )
          )}
        </div>
        
        <div className="p-4 border-t border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-primary/30 transition-all group cursor-pointer">
            <div className="relative shrink-0">
              <div className="rounded-full size-10 ring-2 ring-primary/30 bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                {userName?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="absolute bottom-0 right-0 size-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0B0F13] shadow-sm"></div>
            </div>
            <div className="flex flex-col overflow-hidden text-left flex-1 min-w-0">
              <p className="text-slate-900 dark:text-white text-sm font-bold truncate">{userName || 'Admin'}</p>
              <p className="text-slate-500 dark:text-zinc-500 text-[10px] uppercase font-bold tracking-tight">Administrator</p>
            </div>
            <button onClick={logout} className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-all" title="Logout">
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-50 dark:bg-[#0B0F13] transition-colors duration-500">
        <header className="h-24 flex items-center justify-between px-6 lg:px-10 z-10 shrink-0 border-b border-slate-200/50 dark:border-none">
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 text-slate-700 dark:text-white mr-4 rounded-lg bg-white dark:bg-surface-card border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="hidden md:flex flex-1 max-w-lg h-12">
            <div className="flex w-full items-center rounded-full px-5 h-full relative overflow-hidden bg-white dark:bg-surface-card border border-slate-200 dark:border-white/10 shadow-sm">
              <span className="material-symbols-outlined text-slate-400 dark:text-zinc-500 text-[20px]">search</span>
              <input className="bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:ring-0 w-full ml-3 text-sm font-medium tracking-wide" placeholder="Search users, campaigns, content..." type="text"/>
            </div>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <button 
              onClick={fetchAllData}
              className="p-3 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent"
              title="Refresh data"
            >
              <span className="material-symbols-outlined text-[22px]">refresh</span>
            </button>
            <button 
              onClick={toggleTheme}
              className="p-3 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent"
            >
              <span className="material-symbols-outlined text-[22px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button className="relative p-3 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-transparent">
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(158,28,49,0.8)]"></span>
            </button>
            <button 
              onClick={() => setView('landing')} 
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-white pl-4 pr-5 py-2.5 rounded-full text-sm font-semibold hover:from-primary/90 hover:to-primary/70 transition-all shadow-lg shadow-primary/30 border border-white/10"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              <span className="hidden sm:inline">Exit Admin</span>
            </button>
          </div>
        </header>

        <div ref={mainRef} className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 scroll-smooth pb-20">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white capitalize">
                {activeTab === 'dossiers' ? 'Creator Dossiers' : activeTab}
              </h1>
              <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">Manage your platform</p>
            </div>
            {renderContent()}
          </div>
        </div>
      </main>

      {actionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/10 p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {actionModal.type === 'suspend' ? 'Suspend User' : 
               actionModal.type === 'ban' ? 'Ban User' : 
               actionModal.type === 'reject-kyc' ? 'Reject KYC' : 'Confirm Action'}
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 mb-4">
              {actionModal.type === 'suspend' ? `Are you sure you want to suspend ${actionModal.userName}?` :
               actionModal.type === 'ban' ? `Are you sure you want to ban ${actionModal.userName}? This will prevent them from accessing the platform.` :
               actionModal.type === 'reject-kyc' ? `Reject KYC verification for ${actionModal.userName}?` :
               `Confirm action for ${actionModal.userName}`}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-1">Reason (optional)</label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Enter a reason for this action..."
                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-slate-900 dark:text-white resize-none h-24"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setActionModal(null); setActionReason(''); }}
                className="flex-1 py-2.5 rounded-xl font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (actionModal.type === 'suspend') handleUserStatusAction(actionModal.userId, 'suspend');
                  else if (actionModal.type === 'ban') handleUserStatusAction(actionModal.userId, 'ban');
                  else if (actionModal.type === 'reject-kyc') handleKycAction(actionModal.userId, 'reject');
                }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-white transition-colors ${
                  actionModal.type === 'ban' || actionModal.type === 'reject-kyc' 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-amber-500 hover:bg-amber-600'
                }`}
              >
                {actionModal.type === 'suspend' ? 'Suspend' : 
                 actionModal.type === 'ban' ? 'Ban User' : 
                 actionModal.type === 'reject-kyc' ? 'Reject' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Card: React.FC<{ title?: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({ title, subtitle, children, className = '' }) => (
  <div className={`bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-6 shadow-sm ${className}`}>
    {(title || subtitle) && (
      <div className="mb-2">
        {title && <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>}
        {subtitle && <p className="text-slate-500 dark:text-zinc-400 text-sm mt-0.5">{subtitle}</p>}
      </div>
    )}
    {children}
  </div>
);

const StatCard = ({ label, value, icon, color = 'primary', mini = false }: any) => {
  const colors: any = {
    primary: 'text-primary',
    orange: 'text-orange-500',
    purple: 'text-purple-500',
    rose: 'text-rose-500',
    emerald: 'text-emerald-500',
    blue: 'text-blue-500',
    amber: 'text-amber-500'
  };
  const bgColors: any = {
    primary: 'bg-primary/10',
    orange: 'bg-orange-500/10',
    purple: 'bg-purple-500/10',
    rose: 'bg-rose-500/10',
    emerald: 'bg-emerald-500/10',
    blue: 'bg-blue-500/10',
    amber: 'bg-amber-500/10'
  };

  if (mini) {
    return (
      <div className="bg-white dark:bg-surface-card rounded-xl border border-slate-200 dark:border-white/5 p-4 flex items-center gap-3 shadow-sm">
        <div className={`${bgColors[color]} p-2 rounded-lg`}>
          <span className={`material-symbols-outlined text-lg ${colors[color]}`}>{icon}</span>
        </div>
        <div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-surface-card rounded-2xl border border-slate-200 dark:border-white/5 p-5 shadow-sm hover:border-primary/20 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div className={`${bgColors[color]} p-2.5 rounded-xl`}>
          <span className={`material-symbols-outlined text-xl ${colors[color]}`}>{icon}</span>
        </div>
      </div>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{value}</h3>
      <p className="text-slate-500 dark:text-zinc-400 text-sm">{label}</p>
    </div>
  );
};

const FormInput = ({ label, value, onChange, textarea = false }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean }) => (
  <label className="block">
    <span className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 tracking-wider mb-2 block">{label}</span>
    {textarea ? (
      <textarea 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        rows={3}
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary resize-none"
      />
    ) : (
      <input 
        type="text" 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-primary"
      />
    )}
  </label>
);

const ColorInput = ({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) => (
  <div className="flex flex-col items-center gap-3">
    <input 
      type="color" 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      className="cursor-pointer size-14 rounded-xl appearance-none border-2 border-slate-200 dark:border-white/10 p-0 overflow-hidden bg-transparent hover:border-primary/30 transition-colors" 
    />
    <span className="text-xs text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider">{label}</span>
    <span className="text-xs text-slate-400 dark:text-zinc-500 font-mono">{value}</span>
  </div>
);

const InfoBlock = ({ label, value }: { label: string; value: string }) => (
  <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl">
    <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-1">{label}</p>
    <p className="text-slate-900 dark:text-white font-medium">{value}</p>
  </div>
);

const CourseModal: React.FC<{ course: Course; onSave: (course: Course) => void; onClose: () => void }> = ({ course, onSave, onClose }) => {
  const [formData, setFormData] = useState(course);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#141414] rounded-2xl border border-slate-200 dark:border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b border-slate-200 dark:border-white/5 flex items-center justify-between sticky top-0 bg-white dark:bg-[#141414] z-10">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{course.id?.startsWith('new-') ? 'Add New Course' : 'Edit Course'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <FormInput label="Title" value={formData.title} onChange={(v) => setFormData({...formData, title: v})} />
          <FormInput label="Description" value={formData.description} onChange={(v) => setFormData({...formData, description: v})} textarea />
          <FormInput label="Image URL" value={formData.image} onChange={(v) => setFormData({...formData, image: v})} />
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Duration" value={formData.duration} onChange={(v) => setFormData({...formData, duration: v})} />
            <div>
              <span className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 tracking-wider mb-2 block">Level</span>
              <select 
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0F0F0F] border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white focus:outline-none focus:border-primary"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Category" value={formData.category} onChange={(v) => setFormData({...formData, category: v})} />
            <FormInput label="Instructor" value={formData.instructor} onChange={(v) => setFormData({...formData, instructor: v})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Number of Lessons" value={String(formData.lessons)} onChange={(v) => setFormData({...formData, lessons: parseInt(v) || 0})} />
            <div className="flex items-center gap-3 pt-6">
              <button 
                onClick={() => setFormData({...formData, isPublished: !formData.isPublished})}
                className={`relative w-14 h-7 rounded-full transition-colors ${formData.isPublished ? 'bg-primary' : 'bg-slate-200 dark:bg-white/10'}`}
              >
                <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${formData.isPublished ? 'left-8' : 'left-1'}`}></span>
              </button>
              <span className="text-slate-600 dark:text-zinc-400 text-sm font-medium">Published</span>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-slate-200 dark:border-white/5 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-3 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors"
          >
            {course.id?.startsWith('new-') ? 'Create Course' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

const CreatorDossierModal: React.FC<{
  creator: any;
  campaigns: any[];
  transactions: any[];
  onClose: () => void;
  onEdit: () => void;
  editingDossier: any;
  setEditingDossier: (d: any) => void;
  onSave: () => void;
  saving: boolean;
}> = ({ creator, campaigns, transactions, onClose, onEdit, editingDossier, setEditingDossier, onSave, saving }) => {
  const [dossierTab, setDossierTab] = useState<'overview' | 'social' | 'campaigns' | 'payments'>('overview');
  const extData = creator.extendedData || {};
  const socialStats = extData.socialStats || {};
  const totalFollowers = (socialStats.instagram || 0) + (socialStats.tiktok || 0) + (socialStats.youtube || 0) + (socialStats.twitter || 0);
  const totalEarnings = transactions.reduce((sum: number, t: any) => sum + parseFloat(t.amount || 0), 0);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#141414] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-primary/10 to-transparent">
          <div className="flex items-center gap-4">
            <ImageWithFallback 
              src={creator.avatarUrl} 
              alt={creator.fullName}
              className="size-16 rounded-2xl object-cover border-2 border-white dark:border-white/20 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{creator.fullName}</h3>
                {creator.isVerified && <span className="material-symbols-outlined text-emerald-500">verified</span>}
              </div>
              <p className="text-slate-500 dark:text-zinc-400 text-sm">{creator.email}</p>
              <div className="flex gap-2 mt-2">
                <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{creator.specialization || 'Creator'}</span>
                <span className="bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400 text-xs px-2 py-0.5 rounded-full">{creator.location || 'N/A'}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex border-b border-slate-200 dark:border-white/10 px-6 bg-slate-50 dark:bg-white/[0.02]">
          {['overview', 'social', 'campaigns', 'payments'].map((tab) => (
            <button
              key={tab}
              onClick={() => setDossierTab(tab as any)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                dossierTab === tab 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {editingDossier ? (
            <div className="space-y-4">
              <FormInput label="Bio" value={editingDossier.bio || ''} onChange={(v) => setEditingDossier({...editingDossier, bio: v})} textarea />
              <div className="grid grid-cols-2 gap-4">
                <FormInput label="Location" value={editingDossier.location || ''} onChange={(v) => setEditingDossier({...editingDossier, location: v})} />
                <FormInput label="Specialization" value={editingDossier.specialization || ''} onChange={(v) => setEditingDossier({...editingDossier, specialization: v})} />
              </div>
              <FormInput label="Languages" value={editingDossier.languages || ''} onChange={(v) => setEditingDossier({...editingDossier, languages: v})} />
              <div className="flex gap-3 pt-4">
                <button onClick={() => setEditingDossier(null)} className="flex-1 py-3 border border-slate-200 dark:border-white/10 rounded-xl font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">Cancel</button>
                <button onClick={onSave} disabled={saving} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {dossierTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalFollowers >= 1000 ? `${(totalFollowers/1000).toFixed(1)}K` : totalFollowers}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Total Followers</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{extData.engagementRate || 0}%</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Engagement Rate</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{campaigns.length}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Campaigns</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-primary">${totalEarnings.toFixed(0)}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Total Earnings</p>
                    </div>
                  </div>

                  {creator.bio && (
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-500 mb-2">Bio</p>
                      <p className="text-slate-700 dark:text-zinc-300 text-sm leading-relaxed">{creator.bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <InfoBlock label="Member Since" value={new Date(creator.createdAt || creator.created_at).toLocaleDateString()} />
                    <InfoBlock label="Languages" value={creator.languages || 'Not specified'} />
                    <InfoBlock label="Content Categories" value={(extData.categories || []).join(', ') || 'Not specified'} />
                    <InfoBlock label="Account Status" value={creator.isVerified ? 'Verified' : 'Unverified'} />
                  </div>

                  <button 
                    onClick={onEdit}
                    className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    Edit Dossier
                  </button>
                </div>
              )}

              {dossierTab === 'social' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    {['instagram', 'tiktok', 'youtube', 'twitter'].map((platform) => (
                      <div key={platform} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 flex items-center gap-4">
                        <div className={`size-12 rounded-xl flex items-center justify-center ${
                          platform === 'instagram' ? 'bg-gradient-to-br from-purple-500 to-pink-500' :
                          platform === 'tiktok' ? 'bg-black dark:bg-white/20' :
                          platform === 'youtube' ? 'bg-red-600' :
                          'bg-sky-500'
                        }`}>
                          <span className="text-white text-lg font-bold">{platform.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-slate-900 dark:text-white">
                            {socialStats[platform] ? (socialStats[platform] >= 1000 ? `${(socialStats[platform]/1000).toFixed(1)}K` : socialStats[platform]) : '-'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-zinc-500 capitalize">{platform} Followers</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {extData.portfolioLinks && extData.portfolioLinks.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-500 mb-3">Portfolio Links</p>
                      <div className="space-y-2">
                        {extData.portfolioLinks.map((link: string, i: number) => (
                          <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="block bg-slate-50 dark:bg-white/5 rounded-xl p-3 text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm truncate">
                            {link}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {dossierTab === 'campaigns' && (
                <div className="space-y-4">
                  {campaigns.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-3 block">campaign</span>
                      <p className="text-slate-500 dark:text-zinc-400">No campaign history</p>
                    </div>
                  ) : (
                    campaigns.map((campaign: any) => (
                      <div key={campaign.id} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{campaign.title}</p>
                          <p className="text-sm text-slate-500 dark:text-zinc-400">{campaign.brandName || 'Brand'}</p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            campaign.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                            campaign.status === 'active' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400'
                          }`}>
                            {campaign.status}
                          </span>
                          <p className="text-xs text-slate-400 mt-1">${parseFloat(campaign.budget || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {dossierTab === 'payments' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Total Earnings</p>
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">${totalEarnings.toLocaleString()}</p>
                    </div>
                    <span className="material-symbols-outlined text-3xl text-emerald-500">payments</span>
                  </div>

                  {transactions.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-3 block">receipt_long</span>
                      <p className="text-slate-500 dark:text-zinc-400">No payment history</p>
                    </div>
                  ) : (
                    transactions.slice(0, 10).map((tx: any) => (
                      <div key={tx.id} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{tx.description || 'Payment'}</p>
                          <p className="text-xs text-slate-500 dark:text-zinc-400">{new Date(tx.createdAt || tx.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600 dark:text-emerald-400">+${parseFloat(tx.amount || 0).toLocaleString()}</p>
                          <span className={`text-xs ${tx.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}`}>{tx.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const BrandDossierModal: React.FC<{
  brand: any;
  campaigns: any[];
  transactions: any[];
  onClose: () => void;
  onEdit: () => void;
  editingDossier: any;
  setEditingDossier: (d: any) => void;
  onSave: () => void;
  saving: boolean;
}> = ({ brand, campaigns, transactions, onClose, onEdit, editingDossier, setEditingDossier, onSave, saving }) => {
  const [dossierTab, setDossierTab] = useState<'overview' | 'campaigns' | 'payments'>('overview');
  const extData = brand.extendedData || {};
  const totalSpend = transactions.reduce((sum: number, t: any) => sum + parseFloat(t.amount || 0), 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const completedCampaigns = campaigns.filter(c => c.status === 'completed').length;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#141414] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-transparent">
          <div className="flex items-center gap-4">
            <ImageWithFallback 
              src={brand.avatarUrl} 
              alt={brand.fullName}
              className="size-16 rounded-2xl object-cover border-2 border-white dark:border-white/20 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{brand.fullName}</h3>
                {brand.isVerified && <span className="material-symbols-outlined text-emerald-500">verified</span>}
              </div>
              <p className="text-slate-500 dark:text-zinc-400 text-sm">{brand.email}</p>
              <div className="flex gap-2 mt-2">
                <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full">{extData.industry || 'Brand'}</span>
                <span className="bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400 text-xs px-2 py-0.5 rounded-full">{brand.location || 'N/A'}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex border-b border-slate-200 dark:border-white/10 px-6 bg-slate-50 dark:bg-white/[0.02]">
          {['overview', 'campaigns', 'payments'].map((tab) => (
            <button
              key={tab}
              onClick={() => setDossierTab(tab as any)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                dossierTab === tab 
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                  : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {editingDossier ? (
            <div className="space-y-4">
              <FormInput label="Company Bio" value={editingDossier.bio || ''} onChange={(v) => setEditingDossier({...editingDossier, bio: v})} textarea />
              <div className="grid grid-cols-2 gap-4">
                <FormInput label="Location" value={editingDossier.location || ''} onChange={(v) => setEditingDossier({...editingDossier, location: v})} />
                <FormInput label="Website" value={editingDossier.website || ''} onChange={(v) => setEditingDossier({...editingDossier, website: v})} />
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={() => setEditingDossier(null)} className="flex-1 py-3 border border-slate-200 dark:border-white/10 rounded-xl font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">Cancel</button>
                <button onClick={onSave} disabled={saving} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {dossierTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{campaigns.length}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Total Campaigns</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{activeCampaigns}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Active</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{completedCampaigns}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Completed</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-primary">${totalSpend >= 1000 ? `${(totalSpend/1000).toFixed(1)}K` : totalSpend.toFixed(0)}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Total Spent</p>
                    </div>
                  </div>

                  {brand.bio && (
                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-500 mb-2">Company Bio</p>
                      <p className="text-slate-700 dark:text-zinc-300 text-sm leading-relaxed">{brand.bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <InfoBlock label="Member Since" value={new Date(brand.createdAt || brand.created_at).toLocaleDateString()} />
                    <InfoBlock label="Industry" value={extData.industry || 'Not specified'} />
                    <InfoBlock label="Company Size" value={extData.companySize || 'Not specified'} />
                    <InfoBlock label="Account Status" value={brand.isVerified ? 'Verified' : 'Unverified'} />
                  </div>

                  <button 
                    onClick={onEdit}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    Edit Dossier
                  </button>
                </div>
              )}

              {dossierTab === 'campaigns' && (
                <div className="space-y-4">
                  {campaigns.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-3 block">campaign</span>
                      <p className="text-slate-500 dark:text-zinc-400">No campaigns created</p>
                    </div>
                  ) : (
                    campaigns.map((campaign: any) => (
                      <div key={campaign.id} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-slate-900 dark:text-white">{campaign.title}</p>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            campaign.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                            campaign.status === 'active' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-400'
                          }`}>
                            {campaign.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-zinc-400 line-clamp-2">{campaign.description}</p>
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 dark:border-white/5 text-xs text-slate-400">
                          <span>Budget: ${parseFloat(campaign.budget || 0).toLocaleString()}</span>
                          <span>{new Date(campaign.createdAt || campaign.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {dossierTab === 'payments' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Total Spent</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">${totalSpend.toLocaleString()}</p>
                    </div>
                    <span className="material-symbols-outlined text-3xl text-blue-500">payments</span>
                  </div>

                  {transactions.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-zinc-700 mb-3 block">receipt_long</span>
                      <p className="text-slate-500 dark:text-zinc-400">No payment history</p>
                    </div>
                  ) : (
                    transactions.slice(0, 10).map((tx: any) => (
                      <div key={tx.id} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{tx.description || 'Payment'}</p>
                          <p className="text-xs text-slate-500 dark:text-zinc-400">{new Date(tx.createdAt || tx.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900 dark:text-white">-${parseFloat(tx.amount || 0).toLocaleString()}</p>
                          <span className={`text-xs ${tx.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}`}>{tx.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
