
import React, { useContext, useState, useEffect, useMemo, useRef } from 'react';
import { ThemeContext } from '../App';
import gsap from 'gsap';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminSidebarItemProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
  collapsed?: boolean;
}

const AdminSidebarItem: React.FC<AdminSidebarItemProps> = ({ icon, label, active, onClick, badge, collapsed }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl w-full transition-all duration-300 group relative ${
      active 
        ? 'bg-gradient-to-r from-burgundy/20 to-transparent text-sand-gold border border-burgundy/30 shadow-lg shadow-burgundy/10' 
        : 'text-champagne/60 hover:bg-champagne/5 hover:text-champagne border border-transparent'
    }`}
    title={collapsed ? label : undefined}
  >
    <span className={`material-symbols-outlined text-[20px] ${active ? 'fill-1 text-sand-gold' : ''}`}>{icon}</span>
    {!collapsed && <span className="text-sm font-medium flex-1 text-left">{label}</span>}
    {badge && !collapsed && (
      <span className="bg-burgundy text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center animate-pulse">
        {badge}
      </span>
    )}
    {badge && collapsed && (
      <span className="absolute -top-1 -right-1 bg-burgundy text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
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
}

export const AdminDashboard: React.FC = () => {
  const { branding, updateBranding, siteContent, updateSiteContent, setView, logout, userName, isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const [activeTab, setTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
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

  const mainRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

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
        description: c.description,
        image: c.image,
        duration: c.duration,
        level: c.level,
        category: c.category,
        instructor: c.instructor,
        lessons: parseInt(c.lessons) || 0,
        isPublished: c.isPublished || c.is_published || false
      }));
      setCourses(mappedCourses);
    } catch (err: any) {
      console.error('Failed to fetch courses:', err);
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
    if (!loading) fetchUsers();
  }, [userFilter, userSearch]);

  useEffect(() => {
    if (!loading) fetchCampaigns();
  }, [campaignFilter]);

  const handleUpdateUser = async (userId: string, updates: any) => {
    try {
      await adminFetch(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      fetchUsers();
      fetchStats();
      setEditingUser(null);
    } catch (err: any) {
      alert('Failed to update user: ' + err.message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await adminFetch(`/users/${userId}`, { method: 'DELETE' });
      fetchUsers();
      fetchStats();
    } catch (err: any) {
      alert('Failed to delete user: ' + err.message);
    }
  };

  const handleVerifyUser = async (userId: string, verify: boolean) => {
    try {
      await adminFetch(`/users/${userId}/${verify ? 'verify' : 'unverify'}`, {
        method: 'POST',
      });
      fetchUsers();
    } catch (err: any) {
      alert('Failed to update verification: ' + err.message);
    }
  };

  const handleUpdateCampaign = async (campaignId: string, updates: any) => {
    try {
      await adminFetch(`/campaigns/${campaignId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      fetchCampaigns();
      fetchStats();
    } catch (err: any) {
      alert('Failed to update campaign: ' + err.message);
    }
  };

  const handleModerateItem = async (itemId: string, status: string, notes?: string) => {
    try {
      await adminFetch(`/moderation/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ status, reviewNotes: notes }),
      });
      fetchModeration();
      fetchStats();
    } catch (err: any) {
      alert('Failed to moderate item: ' + err.message);
    }
  };

  const handleSaveSiteContent = async (section: string, content: any) => {
    try {
      await adminFetch(`/site-content/${section}`, {
        method: 'PUT',
        body: JSON.stringify({ content }),
      });
      alert('Content saved successfully!');
    } catch (err: any) {
      alert('Failed to save content: ' + err.message);
    }
  };

  const handleOpenDossier = (user: any) => {
    setSelectedDossier(user);
    const extData = user.extendedData || user.extended_data || {};
    setEditingDossier({
      fullName: user.fullName || user.full_name || '',
      handle: user.handle || '',
      bio: user.bio || '',
      location: user.location || '',
      isVerified: user.isVerified || user.is_verified || false,
      extendedData: extData
    });
  };

  const handleSaveDossier = async () => {
    if (!selectedDossier || !editingDossier) return;
    setDossierSaving(true);
    try {
      await adminFetch(`/users/${selectedDossier.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          fullName: editingDossier.fullName,
          handle: editingDossier.handle,
          bio: editingDossier.bio,
          location: editingDossier.location,
          isVerified: editingDossier.isVerified,
          extendedData: editingDossier.extendedData
        }),
      });
      fetchUsers();
      setSelectedDossier(null);
      setEditingDossier(null);
    } catch (err: any) {
      alert('Failed to save dossier: ' + err.message);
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

  const creatorUsers = useMemo(() => allUsers.filter(u => u.role === 'creator').map(u => ({
    ...u,
    fullName: u.fullName || u.full_name || '',
    avatarUrl: u.avatarUrl || u.avatar_url || '',
    isVerified: u.isVerified || u.is_verified || false,
    extendedData: u.extendedData || u.extended_data || {}
  })), [allUsers]);

  const menuItems = [
    { icon: 'dashboard', label: 'Dashboard', id: 'dashboard' },
    { icon: 'group', label: 'Users', id: 'users', badge: String(stats?.users?.total || 0) },
    { icon: 'folder_shared', label: 'Creator Dossiers', id: 'dossiers', badge: String(creatorUsers.length) },
    { icon: 'campaign', label: 'Campaigns', id: 'campaigns' },
    { icon: 'verified_user', label: 'Moderation', id: 'moderation', badge: stats?.moderation?.pending > 0 ? String(stats.moderation.pending) : undefined },
    { icon: 'school', label: 'Courses', id: 'courses', badge: String(courses.length) },
    { icon: 'payments', label: 'Payments', id: 'payments' },
    { icon: 'analytics', label: 'Analytics', id: 'analytics' },
    { divider: true },
    { icon: 'edit_note', label: 'Site Content', id: 'content' },
    { icon: 'palette', label: 'Branding', id: 'branding' },
    { icon: 'settings', label: 'Settings', id: 'settings' },
    { icon: 'history', label: 'Audit Logs', id: 'audit' },
  ];

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-40">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-burgundy/20 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-transparent border-t-burgundy rounded-full animate-spin absolute inset-0"></div>
          </div>
          <p className="font-black uppercase tracking-[0.3em] text-xs text-champagne/60 mt-6">Loading Admin Console</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-40">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-4xl text-red-500">error</span>
          </div>
          <p className="text-red-400 font-bold text-lg mb-2">Access Denied</p>
          <p className="text-champagne/50 text-sm mb-6">{error}</p>
          <button onClick={() => setView('landing')} className="px-6 py-3 bg-burgundy rounded-xl text-white text-sm font-bold hover:bg-burgundy/80 transition-colors">
            Return to Home
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <GlassStatCard label="Total Users" value={stats?.users?.total || 0} subtext={`${stats?.users?.creators || 0} creators, ${stats?.users?.brands || 0} brands`} icon="group" color="burgundy" />
              <GlassStatCard label="Active Campaigns" value={stats?.campaigns?.active || 0} subtext={`${stats?.campaigns?.total || 0} total`} icon="campaign" color="gold" />
              <GlassStatCard label="Pending Reviews" value={stats?.moderation?.pending || 0} subtext="Items to review" warning={stats?.moderation?.pending > 0} icon="verified_user" color="amber" />
              <GlassStatCard label="Revenue" value={`$${parseFloat(stats?.payments?.releasedAmount || 0).toLocaleString()}`} subtext={`$${parseFloat(stats?.payments?.pendingAmount || 0).toLocaleString()} pending`} icon="payments" color="emerald" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GlassCard title="30-Day Overview" subtitle="Recent platform activity">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                    <div className="bg-gradient-to-br from-burgundy/10 to-transparent rounded-xl p-4 border border-burgundy/20">
                      <p className="text-champagne/50 text-xs uppercase tracking-wider mb-1">New Users</p>
                      <p className="text-3xl font-black text-champagne">{analyticsData?.newUsersLast30Days || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-sand-gold/10 to-transparent rounded-xl p-4 border border-sand-gold/20">
                      <p className="text-champagne/50 text-xs uppercase tracking-wider mb-1">New Campaigns</p>
                      <p className="text-3xl font-black text-champagne">{analyticsData?.newCampaignsLast30Days || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-500/10 to-transparent rounded-xl p-4 border border-emerald-500/20">
                      <p className="text-champagne/50 text-xs uppercase tracking-wider mb-1">Revenue</p>
                      <p className="text-3xl font-black text-champagne">${parseFloat(analyticsData?.revenueLast30Days || 0).toLocaleString()}</p>
                    </div>
                  </div>
                </GlassCard>
              </div>
              
              <GlassCard title="Quick Actions" subtitle="Common tasks">
                <div className="space-y-3 mt-4">
                  {[
                    { icon: 'person_add', label: 'Manage Users', tab: 'users' },
                    { icon: 'campaign', label: 'Review Campaigns', tab: 'campaigns' },
                    { icon: 'school', label: 'Manage Courses', tab: 'courses' },
                    { icon: 'edit_note', label: 'Edit Site Content', tab: 'content' },
                  ].map((action) => (
                    <button 
                      key={action.tab}
                      onClick={() => setTab(action.tab)}
                      className="w-full flex items-center gap-3 p-3 bg-white/5 dark:bg-black/20 rounded-xl border border-champagne/10 hover:border-burgundy/50 hover:bg-burgundy/10 transition-all group"
                    >
                      <span className="material-symbols-outlined text-burgundy group-hover:scale-110 transition-transform">{action.icon}</span>
                      <span className="text-sm text-champagne font-medium">{action.label}</span>
                      <span className="material-symbols-outlined text-champagne/30 ml-auto text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
                    </button>
                  ))}
                </div>
              </GlassCard>
            </div>

            <GlassCard title="Recent Activity" subtitle="Latest actions on the platform">
              <div className="divide-y divide-champagne/10 mt-4">
                {auditLogs.slice(0, 5).map((log, i) => (
                  <div key={log.id || i} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-burgundy/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-burgundy text-sm">history</span>
                      </div>
                      <div>
                        <p className="text-sm text-champagne font-medium">{log.action}</p>
                        <p className="text-xs text-champagne/50">{log.targetType ? `${log.targetType}: ${log.targetId?.slice(0, 8)}...` : 'System'}</p>
                      </div>
                    </div>
                    <span className="text-xs text-champagne/40">{log.createdAt ? new Date(log.createdAt).toLocaleString() : '-'}</span>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <p className="text-champagne/40 text-center py-8">No recent activity</p>
                )}
              </div>
            </GlassCard>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-champagne/40 text-[18px]">search</span>
                  </span>
                  <input 
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 border border-champagne/20 rounded-xl bg-white/5 dark:bg-black/20 text-champagne placeholder-champagne/40 focus:outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy/50 text-sm backdrop-blur-sm transition-all" 
                    placeholder="Search users by name or email..." 
                  />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['all', 'creator', 'brand', 'admin'].map(role => (
                  <button 
                    key={role}
                    onClick={() => setUserFilter(role)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                      userFilter === role 
                        ? 'bg-burgundy text-white shadow-lg shadow-burgundy/25' 
                        : 'bg-white/5 dark:bg-black/20 text-champagne/60 border border-champagne/10 hover:text-champagne hover:border-champagne/30'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <GlassCard title="User Management" subtitle={`${allUsers.length} users`}>
              <div className="overflow-x-auto -mx-6 px-6 mt-4">
                <table className="w-full text-left min-w-[800px]">
                  <thead>
                    <tr className="border-b border-champagne/10 text-champagne/50 text-[10px] uppercase font-bold tracking-widest">
                      <th className="pb-4 pr-4">User</th>
                      <th className="pb-4 pr-4">Role</th>
                      <th className="pb-4 pr-4">Location</th>
                      <th className="pb-4 pr-4">Verified</th>
                      <th className="pb-4 pr-4">Status</th>
                      <th className="pb-4 pr-4">Joined</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne/5">
                    {allUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-champagne/5 transition-colors">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <ImageWithFallback 
                              src={u.avatarUrl || u.avatar_url} 
                              alt={u.fullName || u.full_name || 'User'}
                              fallbackText={u.fullName || u.full_name}
                              className="size-10 rounded-xl object-cover"
                            />
                            <div>
                              <p className="text-sm font-bold text-champagne">{u.fullName || u.full_name}</p>
                              <p className="text-[10px] text-champagne/50">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <select 
                            value={u.role} 
                            onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                            className="bg-black/20 border border-champagne/20 rounded-lg px-3 py-1.5 text-xs text-champagne focus:border-burgundy outline-none"
                          >
                            <option value="creator">Creator</option>
                            <option value="brand">Brand</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne/70">{u.location || '-'}</td>
                        <td className="py-4 pr-4">
                          <button
                            onClick={() => handleVerifyUser(u.id, !(u.isVerified || u.is_verified))}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide border transition-all ${
                              (u.isVerified || u.is_verified)
                                ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30' 
                                : 'bg-champagne/5 text-champagne/40 border-champagne/10 hover:bg-champagne/10 hover:text-champagne/60'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">verified</span>
                            {(u.isVerified || u.is_verified) ? 'Verified' : 'Unverified'}
                          </button>
                        </td>
                        <td className="py-4 pr-4">
                          <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide ${
                            u.onboarded 
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}>
                            {u.onboarded ? 'Active' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne/50">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleUpdateUser(u.id, { onboarded: !u.onboarded })}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold text-burgundy hover:bg-burgundy/20 transition-colors"
                            >
                              {u.onboarded ? 'Suspend' : 'Activate'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(u.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-400 hover:bg-red-500/20 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {allUsers.length === 0 && (
                  <div className="py-16 text-center text-champagne/40">
                    <span className="material-symbols-outlined text-4xl mb-2 block">person_off</span>
                    No users found
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        );

      case 'campaigns':
        return (
          <div className="space-y-6">
            <div className="flex gap-2 flex-wrap">
              {['all', 'draft', 'active', 'paused', 'completed'].map(status => (
                <button 
                  key={status}
                  onClick={() => setCampaignFilter(status)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    campaignFilter === status 
                      ? 'bg-burgundy text-white shadow-lg shadow-burgundy/25' 
                      : 'bg-white/5 dark:bg-black/20 text-champagne/60 border border-champagne/10 hover:text-champagne hover:border-champagne/30'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <GlassCard title="Campaign Management" subtitle={`${allCampaigns.length} campaigns`}>
              <div className="overflow-x-auto -mx-6 px-6 mt-4">
                <table className="w-full text-left min-w-[700px]">
                  <thead>
                    <tr className="border-b border-champagne/10 text-champagne/50 text-[10px] uppercase font-bold tracking-widest">
                      <th className="pb-4 pr-4">Campaign</th>
                      <th className="pb-4 pr-4">Budget</th>
                      <th className="pb-4 pr-4">Platform</th>
                      <th className="pb-4 pr-4">Status</th>
                      <th className="pb-4 pr-4">Created</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne/5">
                    {allCampaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-champagne/5 transition-colors">
                        <td className="py-4 pr-4">
                          <div>
                            <p className="text-sm font-bold text-champagne">{c.title}</p>
                            <p className="text-[10px] text-champagne/50 truncate max-w-[200px]">{c.description}</p>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne font-medium">${parseFloat(c.budget || 0).toLocaleString()}</td>
                        <td className="py-4 pr-4 text-sm text-champagne/70 capitalize">{c.platform || '-'}</td>
                        <td className="py-4 pr-4">
                          <select 
                            value={c.status} 
                            onChange={(e) => handleUpdateCampaign(c.id, { status: e.target.value })}
                            className="bg-black/20 border border-champagne/20 rounded-lg px-3 py-1.5 text-xs text-champagne focus:border-burgundy outline-none"
                          >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne/50">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '-'}</td>
                        <td className="py-4 text-right">
                          <button 
                            onClick={() => handleUpdateCampaign(c.id, { status: c.status === 'active' ? 'paused' : 'active' })}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-burgundy hover:bg-burgundy/20 transition-colors"
                          >
                            {c.status === 'active' ? 'Pause' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {allCampaigns.length === 0 && (
                  <div className="py-16 text-center text-champagne/40">
                    <span className="material-symbols-outlined text-4xl mb-2 block">campaign</span>
                    No campaigns found
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        );

      case 'moderation':
        return (
          <div className="space-y-6">
            <GlassCard title="Moderation Queue" subtitle={`${moderationQueue.length} pending items`}>
              {moderationQueue.length > 0 ? (
                <div className="divide-y divide-champagne/10 mt-4">
                  {moderationQueue.map((item) => (
                    <div key={item.id} className="py-4 flex flex-col sm:flex-row items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded text-[10px] font-bold uppercase">{item.targetType}</span>
                          <span className="text-champagne/40 text-xs">ID: {item.targetId}</span>
                        </div>
                        <p className="text-champagne text-sm mb-1">{item.reason || 'No reason provided'}</p>
                        <p className="text-champagne/40 text-xs">{new Date(item.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => handleModerateItem(item.id, 'approved')}
                          className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold hover:bg-emerald-500/30 transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">check</span>
                          Approve
                        </button>
                        <button 
                          onClick={() => handleModerateItem(item.id, 'rejected')}
                          className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-xs font-bold hover:bg-red-500/30 transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">close</span>
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-3xl text-emerald-400">check_circle</span>
                  </div>
                  <p className="text-champagne/40">All clear! No items pending review.</p>
                </div>
              )}
            </GlassCard>
          </div>
        );

      case 'courses':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-champagne">Creator Academy Courses</h2>
              <button 
                onClick={() => { setEditingCourse({ id: '', title: '', description: '', image: '', duration: '', level: 'Beginner', category: '', instructor: '', lessons: 0, isPublished: false }); setShowCourseModal(true); }}
                className="px-4 py-2.5 bg-burgundy text-white rounded-xl text-sm font-bold hover:bg-burgundy/80 transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                Add Course
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course.id} className="group relative bg-white/5 dark:bg-black/20 backdrop-blur-xl rounded-2xl border border-champagne/10 overflow-hidden hover:border-burgundy/30 transition-all">
                  <div className="aspect-video relative overflow-hidden">
                    <ImageWithFallback 
                      src={course.image} 
                      alt={course.title}
                      fallbackText={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${course.isPublished ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex gap-2">
                      <span className="px-2 py-1 bg-black/40 backdrop-blur rounded-lg text-[10px] text-white font-medium">{course.level}</span>
                      <span className="px-2 py-1 bg-black/40 backdrop-blur rounded-lg text-[10px] text-white font-medium">{course.duration}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-champagne font-bold mb-1 line-clamp-1">{course.title}</h3>
                    <p className="text-champagne/50 text-sm mb-3 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between text-xs text-champagne/40">
                      <span>{course.lessons} lessons</span>
                      <span>{course.instructor}</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => { setEditingCourse(course); setShowCourseModal(true); }}
                        className="flex-1 py-2 bg-burgundy/20 text-burgundy rounded-lg text-xs font-bold hover:bg-burgundy/30 transition-colors"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(course.id)}
                        className="py-2 px-3 bg-red-500/20 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/30 transition-colors"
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
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <GlassStatCard label="Total Revenue" value={`$${parseFloat(stats?.payments?.totalAmount || 0).toLocaleString()}`} icon="account_balance" color="emerald" />
              <GlassStatCard label="Released" value={`$${parseFloat(stats?.payments?.releasedAmount || 0).toLocaleString()}`} icon="check_circle" color="blue" />
              <GlassStatCard label="Pending" value={`$${parseFloat(stats?.payments?.pendingAmount || 0).toLocaleString()}`} icon="schedule" color="amber" />
            </div>

            <GlassCard title="Recent Transactions" subtitle="Payment history">
              <div className="overflow-x-auto -mx-6 px-6 mt-4">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="border-b border-champagne/10 text-champagne/50 text-[10px] uppercase font-bold tracking-widest">
                      <th className="pb-4 pr-4">Transaction</th>
                      <th className="pb-4 pr-4">Amount</th>
                      <th className="pb-4 pr-4">Status</th>
                      <th className="pb-4 pr-4">Date</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne/5">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-champagne/5 transition-colors">
                        <td className="py-4 pr-4">
                          <div>
                            <p className="text-sm font-medium text-champagne">{tx.description || 'Payment'}</p>
                            <p className="text-[10px] text-champagne/50">{tx.reference || tx.id}</p>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne font-bold">${parseFloat(tx.amount || 0).toLocaleString()}</td>
                        <td className="py-4 pr-4">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                            tx.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                            tx.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-sm text-champagne/50">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '-'}</td>
                        <td className="py-4 text-right">
                          {tx.status === 'pending' && (
                            <button className="px-3 py-1.5 rounded-lg text-xs font-bold text-burgundy hover:bg-burgundy/20 transition-colors">
                              Release
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {transactions.length === 0 && (
                  <div className="py-16 text-center text-champagne/40">
                    <span className="material-symbols-outlined text-4xl mb-2 block">payments</span>
                    No transactions yet
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassStatCard label="Total Users" value={stats?.users?.total || 0} subtext={`${stats?.users?.creators || 0} creators`} icon="group" color="burgundy" />
              <GlassStatCard label="Campaigns" value={stats?.campaigns?.total || 0} subtext={`${stats?.campaigns?.active || 0} active`} icon="campaign" color="gold" />
              <GlassStatCard label="Revenue" value={`$${parseFloat(stats?.payments?.totalAmount || 0).toLocaleString()}`} icon="payments" color="emerald" />
              <GlassStatCard label="Avg. Deal Size" value={`$${stats?.campaigns?.total > 0 ? Math.round((stats?.payments?.totalAmount || 0) / stats.campaigns.total).toLocaleString() : 0}`} icon="trending_up" color="blue" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard title="User Growth" subtitle="Last 30 days">
                <div className="h-48 flex items-end justify-between gap-2 mt-6 px-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div 
                        className="w-full bg-gradient-to-t from-burgundy to-burgundy/50 rounded-t-lg transition-all"
                        style={{ height: `${20 + Math.random() * 80}%` }}
                      ></div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard title="Revenue Trend" subtitle="Monthly breakdown">
                <div className="h-48 flex items-end justify-between gap-2 mt-6 px-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-500 to-emerald-500/50 rounded-t-lg transition-all"
                        style={{ height: `${30 + Math.random() * 70}%` }}
                      ></div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            <GlassCard title="Platform Distribution" subtitle="User breakdown by type">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                <div className="text-center p-6 bg-burgundy/10 rounded-xl border border-burgundy/20">
                  <p className="text-4xl font-black text-burgundy mb-2">{stats?.users?.creators || 0}</p>
                  <p className="text-champagne/60 text-sm font-medium">Creators</p>
                </div>
                <div className="text-center p-6 bg-sand-gold/10 rounded-xl border border-sand-gold/20">
                  <p className="text-4xl font-black text-sand-gold mb-2">{stats?.users?.brands || 0}</p>
                  <p className="text-champagne/60 text-sm font-medium">Brands</p>
                </div>
                <div className="text-center p-6 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <p className="text-4xl font-black text-blue-400 mb-2">{stats?.users?.admins || 0}</p>
                  <p className="text-champagne/60 text-sm font-medium">Admins</p>
                </div>
              </div>
            </GlassCard>
          </div>
        );

      case 'content':
        return (
          <div className="space-y-6">
            <GlassCard title="Site Content Editor" subtitle="Customize your landing page">
              <div className="space-y-8 mt-6">
                <div className="space-y-4">
                  <h4 className="text-champagne font-bold border-b border-champagne/10 pb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-burgundy">auto_awesome</span>
                    Hero Section
                  </h4>
                  <GlassInput label="Badge Text" value={siteContent.hero.badge} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, badge: v}})} />
                  <GlassInput label="Title" value={siteContent.hero.title} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, title: v}})} />
                  <GlassInput label="Gradient Text" value={siteContent.hero.titleGradient} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, titleGradient: v}})} />
                  <GlassInput label="Subtitle" value={siteContent.hero.subtitle} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, subtitle: v}})} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <GlassInput label="Primary CTA" value={siteContent.hero.primaryCTA} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, primaryCTA: v}})} />
                    <GlassInput label="Secondary CTA" value={siteContent.hero.secondaryCTA} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, secondaryCTA: v}})} />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-champagne font-bold border-b border-champagne/10 pb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-burgundy">rocket_launch</span>
                    Final CTA Section
                  </h4>
                  <GlassInput label="Title" value={siteContent.finalCTA.title} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, title: v}})} />
                  <GlassInput label="Highlight" value={siteContent.finalCTA.highlight} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, highlight: v}})} />
                  <GlassInput label="Subtitle" value={siteContent.finalCTA.subtitle} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, subtitle: v}})} />
                  <GlassInput label="Button Text" value={siteContent.finalCTA.buttonText} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, buttonText: v}})} />
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    onClick={() => handleSaveSiteContent('hero', siteContent.hero)}
                    className="px-6 py-3 bg-burgundy text-white rounded-xl font-bold text-sm hover:bg-burgundy/80 transition-colors flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">save</span>
                    Save Changes
                  </button>
                  <button 
                    onClick={() => setView('landing')} 
                    className="px-6 py-3 border border-champagne/20 text-champagne rounded-xl font-bold text-sm hover:bg-champagne/5 transition-colors flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">visibility</span>
                    Preview Site
                  </button>
                </div>
              </div>
            </GlassCard>
          </div>
        );

      case 'branding':
        return (
          <div className="space-y-6">
            <GlassCard title="Brand Customization" subtitle="Customize your platform's look and feel">
              <div className="space-y-8 mt-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                  <GlassColorInput label="Primary Color" value={branding.primaryColor} onChange={(c:string) => updateBranding({primaryColor: c})} />
                  <GlassColorInput label="Background Dark" value={branding.bgDark} onChange={(c:string) => updateBranding({bgDark: c})} />
                  <GlassColorInput label="Accent Color" value={branding.accentColor} onChange={(c:string) => updateBranding({accentColor: c})} />
                </div>
                
                <div className="p-4 bg-champagne/5 rounded-xl border border-champagne/10">
                  <p className="text-champagne/60 text-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-burgundy">info</span>
                    Changes are applied in real-time. Click "Preview Site" to see the effects on the landing page.
                  </p>
                </div>

                <button 
                  onClick={() => setView('landing')} 
                  className="px-6 py-3 bg-burgundy text-white rounded-xl font-bold text-sm hover:bg-burgundy/80 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">visibility</span>
                  Preview Site
                </button>
              </div>
            </GlassCard>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            <GlassCard title="Platform Settings" subtitle="Configure your platform">
              <div className="space-y-6 mt-6">
                <div className="flex items-center justify-between p-4 bg-champagne/5 rounded-xl border border-champagne/10">
                  <div>
                    <p className="text-champagne font-medium">Dark Mode</p>
                    <p className="text-champagne/50 text-sm">Toggle between light and dark theme</p>
                  </div>
                  <button 
                    onClick={toggleDarkMode}
                    className={`relative w-14 h-7 rounded-full transition-colors ${isDarkMode ? 'bg-burgundy' : 'bg-champagne/30'}`}
                  >
                    <span className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${isDarkMode ? 'left-8' : 'left-1'}`}></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-champagne/5 rounded-xl border border-champagne/10">
                  <div>
                    <p className="text-champagne font-medium">Maintenance Mode</p>
                    <p className="text-champagne/50 text-sm">Temporarily disable public access</p>
                  </div>
                  <button className="relative w-14 h-7 rounded-full bg-champagne/30 transition-colors">
                    <span className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full"></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-champagne/5 rounded-xl border border-champagne/10">
                  <div>
                    <p className="text-champagne font-medium">Email Notifications</p>
                    <p className="text-champagne/50 text-sm">Receive admin alerts via email</p>
                  </div>
                  <button className="relative w-14 h-7 rounded-full bg-burgundy transition-colors">
                    <span className="absolute top-1 left-8 w-5 h-5 bg-white rounded-full"></span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-champagne/5 rounded-xl border border-champagne/10">
                  <div>
                    <p className="text-champagne font-medium">Auto-approve Creators</p>
                    <p className="text-champagne/50 text-sm">Automatically approve new creator signups</p>
                  </div>
                  <button className="relative w-14 h-7 rounded-full bg-champagne/30 transition-colors">
                    <span className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full"></span>
                  </button>
                </div>
              </div>
            </GlassCard>

            <GlassCard title="Danger Zone" subtitle="Irreversible actions">
              <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                  <div>
                    <p className="text-red-400 font-medium">Clear All Data</p>
                    <p className="text-red-400/60 text-sm">Permanently delete all platform data</p>
                  </div>
                  <button className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-bold hover:bg-red-500/30 transition-colors">
                    Clear Data
                  </button>
                </div>
              </div>
            </GlassCard>
          </div>
        );

      case 'dossiers':
        return (
          <div className="space-y-6">
            {selectedDossier && editingDossier ? (
              <GlassCard>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <button onClick={() => { setSelectedDossier(null); setEditingDossier(null); }} className="text-champagne/50 hover:text-champagne transition-colors">
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div>
                      <h3 className="text-lg font-bold text-champagne">Creator Dossier</h3>
                      <p className="text-xs text-champagne/50">{selectedDossier.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleVerifyUser(selectedDossier.id, !editingDossier.isVerified)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        editingDossier.isVerified 
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                          : 'bg-champagne/10 text-champagne/50 border border-champagne/20'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{editingDossier.isVerified ? 'verified' : 'shield'}</span>
                      {editingDossier.isVerified ? 'Verified' : 'Not Verified'}
                    </button>
                    <button
                      onClick={handleSaveDossier}
                      disabled={dossierSaving}
                      className="bg-burgundy text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-burgundy/80 disabled:opacity-50 flex items-center gap-2 transition-colors"
                    >
                      {dossierSaving ? <span className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <span className="material-symbols-outlined text-sm">save</span>}
                      Save Changes
                    </button>
                  </div>
                </div>

                <div className="space-y-6 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    <div className="size-24 rounded-2xl overflow-hidden bg-champagne/10 shrink-0">
                      <ImageWithFallback 
                        src={selectedDossier.avatarUrl || selectedDossier.avatar_url}
                        alt={selectedDossier.fullName || selectedDossier.full_name}
                        fallbackText={selectedDossier.fullName || selectedDossier.full_name}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                      <GlassInput label="Full Name" value={editingDossier.fullName} onChange={(v: string) => setEditingDossier({...editingDossier, fullName: v})} />
                      <GlassInput label="Handle" value={editingDossier.handle} onChange={(v: string) => setEditingDossier({...editingDossier, handle: v})} />
                      <GlassInput label="Location" value={editingDossier.location} onChange={(v: string) => setEditingDossier({...editingDossier, location: v})} />
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">Joined</span>
                        <p className="p-3 bg-black/20 border border-champagne/10 rounded-xl text-champagne text-sm">{selectedDossier.createdAt ? new Date(selectedDossier.createdAt).toLocaleDateString() : '-'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">Bio</span>
                    <textarea 
                      className="w-full bg-black/20 border border-champagne/10 rounded-xl p-4 text-champagne text-sm min-h-[100px] resize-none focus:border-burgundy outline-none transition-colors"
                      value={editingDossier.bio}
                      onChange={e => setEditingDossier({...editingDossier, bio: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">Primary Niche</span>
                      <select 
                        className="w-full bg-black/20 border border-champagne/10 rounded-xl p-3 text-champagne text-sm focus:border-burgundy outline-none appearance-none transition-colors"
                        value={editingDossier.extendedData?.niche?.primary || ''}
                        onChange={e => setEditingDossier({
                          ...editingDossier, 
                          extendedData: {
                            ...editingDossier.extendedData,
                            niche: { ...editingDossier.extendedData?.niche, primary: e.target.value }
                          }
                        })}
                      >
                        <option value="">Not set</option>
                        {['Lifestyle', 'Tech', 'Beauty', 'Fashion', 'Travel', 'Finance', 'Food & Cooking', 'Fitness & Health', 'Gaming', 'Education', 'Entertainment', 'Music', 'Sports', 'Business', 'Parenting', 'Art & Design', 'Photography', 'Comedy', 'Motivation', 'Other'].map(n => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <GlassInput 
                      label="Total Reach" 
                      value={editingDossier.extendedData?.stats?.totalReach || ''} 
                      onChange={(v: string) => setEditingDossier({
                        ...editingDossier, 
                        extendedData: {
                          ...editingDossier.extendedData,
                          stats: { ...editingDossier.extendedData?.stats, totalReach: v }
                        }
                      })} 
                    />
                    <GlassInput 
                      label="Engagement Rate" 
                      value={editingDossier.extendedData?.stats?.engagement || ''} 
                      onChange={(v: string) => setEditingDossier({
                        ...editingDossier, 
                        extendedData: {
                          ...editingDossier.extendedData,
                          stats: { ...editingDossier.extendedData?.stats, engagement: v }
                        }
                      })} 
                    />
                  </div>
                </div>
              </GlassCard>
            ) : (
              <GlassCard title="Creator Dossiers" subtitle={`${creatorUsers.length} creators`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                  {creatorUsers.map((user) => (
                    <div key={user.id} className="bg-black/20 rounded-xl border border-champagne/10 p-4 hover:border-burgundy/30 transition-all group">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative">
                          <ImageWithFallback 
                            src={user.avatarUrl} 
                            alt={user.fullName}
                            fallbackText={user.fullName}
                            className="size-12 rounded-xl object-cover"
                          />
                          {user.isVerified && (
                            <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-0.5 border-2 border-deep-wine">
                              <span className="material-symbols-outlined text-[10px]">verified</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="text-champagne font-bold truncate">{user.fullName}</p>
                          <p className="text-champagne/40 text-xs truncate">{user.handle}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs mb-4">
                        <span className="text-champagne/50">{user.location || 'No location'}</span>
                        <span className={`px-2 py-0.5 rounded-lg font-bold ${user.onboarded ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                          {user.onboarded ? 'Active' : 'Pending'}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleOpenDossier(user)}
                        className="w-full py-2.5 bg-burgundy/20 text-burgundy rounded-xl text-xs font-bold hover:bg-burgundy/30 transition-colors flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-sm">folder_open</span>
                        View Dossier
                      </button>
                    </div>
                  ))}
                  {creatorUsers.length === 0 && (
                    <div className="col-span-full py-12 text-center text-champagne/40">
                      <span className="material-symbols-outlined text-4xl mb-2 block">person_off</span>
                      No creators found
                    </div>
                  )}
                </div>
              </GlassCard>
            )}
          </div>
        );

      case 'audit':
        return (
          <div className="space-y-6">
            <GlassCard title="Audit Logs" subtitle="System activity history">
              <div className="flex justify-end mb-4">
                <button onClick={fetchAuditLogs} className="text-burgundy text-sm font-medium flex items-center gap-1 hover:text-burgundy/80 transition-colors">
                  <span className="material-symbols-outlined text-sm">refresh</span>
                  Refresh
                </button>
              </div>
              <div className="divide-y divide-champagne/10 max-h-[600px] overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-4 flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-burgundy/20 flex items-center justify-center mt-0.5">
                        <span className="material-symbols-outlined text-burgundy text-sm">history</span>
                      </div>
                      <div>
                        <p className="text-champagne text-sm font-medium">{log.action}</p>
                        <p className="text-champagne/40 text-xs">{log.targetType ? `${log.targetType}: ${log.targetId}` : 'System action'}</p>
                      </div>
                    </div>
                    <p className="text-champagne/30 text-xs shrink-0">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <div className="py-16 text-center text-champagne/40">No audit logs yet</div>
                )}
              </div>
            </GlassCard>
          </div>
        );

      default:
        return (
          <div className="py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-burgundy/10 flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-burgundy">construction</span>
            </div>
            <p className="text-champagne/40 font-bold uppercase tracking-widest">Module Coming Soon</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gradient-to-br from-deep-wine via-burgundy/20 to-deep-wine dark:from-deep-wine dark:via-black dark:to-deep-wine font-display text-champagne">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[60%] h-[40%] bg-burgundy/10 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-[40%] h-[30%] bg-sand-gold/5 blur-[100px] rounded-full"></div>
      </div>

      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}

      <aside className={`fixed md:relative z-50 flex flex-col ${sidebarCollapsed ? 'w-20' : 'w-72'} h-full bg-deep-wine/80 backdrop-blur-2xl border-r border-champagne/10 transition-all duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className={`p-4 md:p-6 flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="aspect-square rounded-xl size-10 flex items-center justify-center overflow-hidden bg-burgundy/20 border border-burgundy/30">
                <img src="/logo.png" alt="Content Africa" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col text-left">
                <h1 className="text-champagne text-base font-bold leading-none mb-1">Content Africa</h1>
                <p className="text-champagne/40 text-[10px] uppercase tracking-widest font-medium">Admin Console</p>
              </div>
            </div>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex text-champagne/50 hover:text-champagne p-1 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">{sidebarCollapsed ? 'chevron_right' : 'chevron_left'}</span>
          </button>
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-champagne/50 hover:text-champagne"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <nav className={`flex-1 overflow-y-auto ${sidebarCollapsed ? 'px-2' : 'px-4'} py-2 space-y-1`}>
          {menuItems.map((item, i) => 
            item.divider ? (
              <div key={i} className="h-px bg-champagne/10 my-4 mx-2"></div>
            ) : (
              <AdminSidebarItem 
                key={item.id}
                icon={item.icon!} 
                label={item.label!} 
                active={activeTab === item.id} 
                onClick={() => { setTab(item.id!); setMobileMenuOpen(false); if (item.id === 'analytics') fetchAnalytics(); if (item.id === 'audit') fetchAuditLogs(); }} 
                badge={item.badge}
                collapsed={sidebarCollapsed}
              />
            )
          )}
        </nav>
        
        <div className={`p-4 border-t border-champagne/10 ${sidebarCollapsed ? 'flex justify-center' : ''}`}>
          {sidebarCollapsed ? (
            <button onClick={logout} className="w-10 h-10 rounded-xl bg-burgundy/20 flex items-center justify-center text-champagne/60 hover:bg-burgundy/30 hover:text-champagne transition-colors" title="Logout">
              <span className="material-symbols-outlined text-sm">logout</span>
            </button>
          ) : (
            <button onClick={logout} className="flex items-center gap-3 p-3 rounded-xl hover:bg-champagne/5 cursor-pointer transition-colors w-full group">
              <div className="size-10 rounded-xl bg-burgundy/20 flex items-center justify-center border border-burgundy/30">
                <span className="material-symbols-outlined text-sm text-champagne/60">person</span>
              </div>
              <div className="flex flex-col overflow-hidden text-left flex-1">
                <p className="text-champagne text-sm font-medium truncate">{userName || 'Admin'}</p>
                <p className="text-champagne/40 text-[10px] truncate">Administrator</p>
              </div>
              <span className="material-symbols-outlined text-champagne/30 text-sm group-hover:text-burgundy transition-colors">logout</span>
            </button>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header ref={headerRef} className="flex items-center justify-between border-b border-champagne/10 h-16 px-4 md:px-6 bg-deep-wine/40 backdrop-blur-xl z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-champagne/60 hover:text-champagne transition-colors"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div className="relative w-full max-w-md hidden sm:block">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-champagne/40 text-[20px]">search</span>
              </span>
              <input 
                className="block w-full pl-11 pr-4 py-2.5 border border-champagne/10 rounded-xl leading-5 bg-white/5 dark:bg-black/20 text-champagne placeholder-champagne/40 focus:outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy/50 sm:text-sm transition-all backdrop-blur-sm" 
                placeholder="Search..." 
                type="text"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={fetchAllData} 
              className="p-2 text-champagne/50 hover:text-champagne hover:bg-champagne/5 rounded-xl transition-colors" 
              title="Refresh data"
            >
              <span className="material-symbols-outlined">refresh</span>
            </button>
            <button 
              onClick={toggleDarkMode}
              className="p-2 text-champagne/50 hover:text-champagne hover:bg-champagne/5 rounded-xl transition-colors"
              title="Toggle theme"
            >
              <span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button 
              onClick={() => setView('landing')} 
              className="text-burgundy hover:text-champagne border border-burgundy/30 bg-burgundy/10 px-3 md:px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:bg-burgundy/20 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm hidden sm:block">arrow_back</span>
              <span className="hidden sm:inline">Exit Admin</span>
              <span className="sm:hidden">Exit</span>
            </button>
          </div>
        </header>
        
        <div ref={mainRef} className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-black text-champagne capitalize">{activeTab === 'dossiers' ? 'Creator Dossiers' : activeTab}</h1>
              <p className="text-champagne/40 text-sm mt-1">Manage your platform</p>
            </div>
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

const GlassCard: React.FC<{ title?: string; subtitle?: string; children: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="bg-white/5 dark:bg-black/20 backdrop-blur-xl rounded-2xl border border-champagne/10 p-6 shadow-xl">
    {(title || subtitle) && (
      <div className="flex items-center justify-between">
        <div>
          {title && <h3 className="text-lg font-bold text-champagne">{title}</h3>}
          {subtitle && <p className="text-champagne/40 text-sm">{subtitle}</p>}
        </div>
      </div>
    )}
    {children}
  </div>
);

const GlassStatCard = ({ label, value, subtext, warning, icon, color }: any) => {
  const colorClasses: Record<string, string> = {
    burgundy: 'from-burgundy/20 to-burgundy/5 border-burgundy/20',
    gold: 'from-sand-gold/20 to-sand-gold/5 border-sand-gold/20',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
    blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/20',
  };
  const iconColors: Record<string, string> = {
    burgundy: 'text-burgundy',
    gold: 'text-sand-gold',
    amber: 'text-amber-400',
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
  };
  
  return (
    <div className={`bg-gradient-to-br ${colorClasses[color] || colorClasses.burgundy} backdrop-blur-xl rounded-2xl p-5 border shadow-xl group hover:scale-[1.02] transition-transform`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-champagne/50 text-xs font-medium uppercase tracking-wider">{label}</p>
          <h3 className="text-champagne text-2xl md:text-3xl font-black mt-1">{value}</h3>
        </div>
        <div className="p-2.5 bg-black/20 rounded-xl border border-champagne/10">
          <span className={`material-symbols-outlined text-[20px] ${iconColors[color] || iconColors.burgundy}`}>{icon}</span>
        </div>
      </div>
      {subtext && (
        <div className="flex items-center text-xs">
          <span className={`${warning ? 'text-amber-400' : 'text-champagne/50'} font-medium`}>{subtext}</span>
        </div>
      )}
    </div>
  );
};

const GlassInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">{label}</span>
    <input 
      type="text" 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      className="w-full bg-black/20 border border-champagne/10 rounded-xl p-3 text-champagne text-sm focus:border-burgundy focus:ring-1 focus:ring-burgundy/50 outline-none transition-all backdrop-blur-sm" 
    />
  </label>
);

const GlassColorInput = ({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) => (
  <div className="flex flex-col items-center gap-3">
    <div className="relative">
      <input 
        type="color" 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        className="cursor-pointer size-14 rounded-xl appearance-none border-2 border-champagne/20 p-0 overflow-hidden bg-transparent hover:border-champagne/40 transition-colors" 
      />
    </div>
    <span className="text-[10px] text-champagne/50 font-bold uppercase tracking-widest">{label}</span>
    <span className="text-xs text-champagne/30 font-mono">{value}</span>
  </div>
);

const CourseModal: React.FC<{ course: Course; onSave: (course: Course) => void; onClose: () => void }> = ({ course, onSave, onClose }) => {
  const [formData, setFormData] = useState(course);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-deep-wine/95 backdrop-blur-2xl rounded-2xl border border-champagne/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-champagne/10 flex items-center justify-between sticky top-0 bg-deep-wine/95 backdrop-blur-xl z-10">
          <h3 className="text-lg font-bold text-champagne">{course.id ? 'Edit Course' : 'Add New Course'}</h3>
          <button onClick={onClose} className="text-champagne/50 hover:text-champagne transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <GlassInput label="Title" value={formData.title} onChange={(v) => setFormData({...formData, title: v})} />
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">Description</span>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full bg-black/20 border border-champagne/10 rounded-xl p-3 text-champagne text-sm min-h-[100px] resize-none focus:border-burgundy outline-none transition-colors"
            />
          </div>
          <GlassInput label="Image URL" value={formData.image} onChange={(v) => setFormData({...formData, image: v})} />
          <div className="grid grid-cols-2 gap-4">
            <GlassInput label="Duration" value={formData.duration} onChange={(v) => setFormData({...formData, duration: v})} />
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-champagne/50 tracking-widest ml-1">Level</span>
              <select 
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                className="w-full bg-black/20 border border-champagne/10 rounded-xl p-3 text-champagne text-sm focus:border-burgundy outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <GlassInput label="Category" value={formData.category} onChange={(v) => setFormData({...formData, category: v})} />
            <GlassInput label="Instructor" value={formData.instructor} onChange={(v) => setFormData({...formData, instructor: v})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <GlassInput label="Number of Lessons" value={String(formData.lessons)} onChange={(v) => setFormData({...formData, lessons: parseInt(v) || 0})} />
            <div className="flex items-center gap-3 pt-6">
              <button 
                onClick={() => setFormData({...formData, isPublished: !formData.isPublished})}
                className={`relative w-12 h-6 rounded-full transition-colors ${formData.isPublished ? 'bg-burgundy' : 'bg-champagne/20'}`}
              >
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.isPublished ? 'left-7' : 'left-1'}`}></span>
              </button>
              <span className="text-champagne/60 text-sm">Published</span>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-champagne/10 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border border-champagne/20 text-champagne rounded-xl text-sm font-medium hover:bg-champagne/5 transition-colors">
            Cancel
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="px-6 py-2 bg-burgundy text-white rounded-xl text-sm font-bold hover:bg-burgundy/80 transition-colors"
          >
            {course.id ? 'Save Changes' : 'Create Course'}
          </button>
        </div>
      </div>
    </div>
  );
};
