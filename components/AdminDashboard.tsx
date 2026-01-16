
import React, { useContext, useState, useEffect, useMemo } from 'react';
import { ThemeContext } from '../App';

interface AdminSidebarItemProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
}

const AdminSidebarItem: React.FC<AdminSidebarItemProps> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transition-colors group ${
      active 
        ? 'bg-maroon-900/10 text-maroon-500 border border-maroon-900/20' 
        : 'text-zinc-500 hover:bg-white/5 hover:text-white'
    }`}
  >
    <span className={`material-symbols-outlined text-[20px] ${active ? 'fill-1' : ''}`}>{icon}</span>
    <span className="text-sm font-medium flex-1 text-left">{label}</span>
    {badge && (
      <span className="bg-maroon-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded min-w-[20px] text-center">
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

export const AdminDashboard: React.FC = () => {
  const { branding, updateBranding, siteContent, updateSiteContent, setView, logout, userName } = useContext(ThemeContext);
  const [activeTab, setTab] = useState('dashboard');
  
  const [stats, setStats] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<any[]>([]);
  const [moderationQueue, setModerationQueue] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userFilter, setUserFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [selectedDossier, setSelectedDossier] = useState<any>(null);
  const [editingDossier, setEditingDossier] = useState<any>(null);
  const [dossierSaving, setDossierSaving] = useState(false);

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

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchCampaigns(),
        fetchModeration(),
        fetchAnalytics()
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

  const creatorUsers = useMemo(() => allUsers.filter(u => u.role === 'creator').map(u => ({
    ...u,
    fullName: u.fullName || u.full_name || '',
    avatarUrl: u.avatarUrl || u.avatar_url || '',
    isVerified: u.isVerified || u.is_verified || false,
    extendedData: u.extendedData || u.extended_data || {}
  })), [allUsers]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-40 opacity-20">
          <div className="w-12 h-12 border-4 border-white/20 border-t-maroon-900 rounded-full animate-spin mb-4"></div>
          <p className="font-black uppercase tracking-widest text-xs text-white">Loading Admin Console...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-40">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-4">error</span>
          <p className="text-red-400 font-bold mb-2">Access Denied</p>
          <p className="text-zinc-500 text-sm mb-4">{error}</p>
          <button onClick={() => setView('landing')} className="px-4 py-2 bg-maroon-900 rounded-lg text-white text-sm">Return to Home</button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Users" value={stats?.users?.total || 0} subtext={`${stats?.users?.creators || 0} creators, ${stats?.users?.brands || 0} brands`} icon="group" />
              <StatCard label="Active Campaigns" value={stats?.campaigns?.active || 0} subtext={`${stats?.campaigns?.total || 0} total`} icon="campaign" />
              <StatCard label="Pending Moderation" value={stats?.moderation?.pending || 0} subtext="Items to review" warning={stats?.moderation?.pending > 0} icon="verified_user" />
              <StatCard label="Revenue (Released)" value={`$${parseFloat(stats?.payments?.releasedAmount || 0).toLocaleString()}`} subtext={`$${parseFloat(stats?.payments?.pendingAmount || 0).toLocaleString()} pending`} icon="payments" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#1E1E1E] rounded-xl border border-[#333] p-6 shadow-sm text-left">
                <div className="flex items-center justify-between mb-6">
                  <div><h3 className="text-lg font-semibold text-white">30-Day Overview</h3><p className="text-sm text-zinc-500">Recent platform activity</p></div>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <div className="bg-[#121212] rounded-lg p-4 border border-[#333]">
                    <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">New Users</p>
                    <p className="text-2xl font-bold text-white">{analyticsData?.newUsersLast30Days || 0}</p>
                  </div>
                  <div className="bg-[#121212] rounded-lg p-4 border border-[#333]">
                    <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">New Campaigns</p>
                    <p className="text-2xl font-bold text-white">{analyticsData?.newCampaignsLast30Days || 0}</p>
                  </div>
                  <div className="bg-[#121212] rounded-lg p-4 border border-[#333]">
                    <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Revenue</p>
                    <p className="text-2xl font-bold text-white">${parseFloat(analyticsData?.revenueLast30Days || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-6 shadow-sm text-left">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button onClick={() => setTab('users')} className="w-full flex items-center gap-3 p-3 bg-[#121212] rounded-lg border border-[#333] hover:border-maroon-900/50 transition-colors">
                    <span className="material-symbols-outlined text-maroon-500">person_add</span>
                    <span className="text-sm text-white">Manage Users</span>
                  </button>
                  <button onClick={() => setTab('campaigns')} className="w-full flex items-center gap-3 p-3 bg-[#121212] rounded-lg border border-[#333] hover:border-maroon-900/50 transition-colors">
                    <span className="material-symbols-outlined text-maroon-500">campaign</span>
                    <span className="text-sm text-white">Review Campaigns</span>
                  </button>
                  <button onClick={() => setTab('content')} className="w-full flex items-center gap-3 p-3 bg-[#121212] rounded-lg border border-[#333] hover:border-maroon-900/50 transition-colors">
                    <span className="material-symbols-outlined text-maroon-500">edit_note</span>
                    <span className="text-sm text-white">Edit Site Content</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 bg-[#1E1E1E] rounded-xl border border-[#333] p-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-zinc-500 text-[18px]">search</span></span>
                  <input 
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-[#333] rounded-lg bg-[#121212] text-white placeholder-zinc-500 focus:outline-none focus:border-maroon-600 text-sm" 
                    placeholder="Search users..." 
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {['all', 'creator', 'brand', 'admin'].map(role => (
                  <button 
                    key={role}
                    onClick={() => setUserFilter(role)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${userFilter === role ? 'bg-maroon-900 text-white' : 'bg-[#121212] text-zinc-500 border border-[#333] hover:text-white'}`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
              <div className="p-6 border-b border-[#333] flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">User Management</h3>
                <span className="text-zinc-500 text-sm">{allUsers.length} users</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#333] text-zinc-500 text-[10px] uppercase font-bold tracking-widest">
                      <th className="p-4">User</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Verified</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Joined</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#333]">
                    {allUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={u.avatarUrl || `https://ui-avatars.com/api/?name=${u.fullName}&background=7e1122&color=fff`} className="size-8 rounded-full object-cover" alt="" />
                            <div>
                              <p className="text-sm font-bold text-white">{u.fullName}</p>
                              <p className="text-[10px] text-zinc-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <select 
                            value={u.role} 
                            onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                            className="bg-[#121212] border border-[#333] rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="creator">Creator</option>
                            <option value="brand">Brand</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="p-4 text-sm text-zinc-300">{u.location || '-'}</td>
                        <td className="p-4">
                          <button
                            onClick={() => handleVerifyUser(u.id, !u.isVerified)}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border transition-colors ${
                              u.isVerified 
                                ? 'bg-blue-900/20 text-blue-400 border-blue-900/30 hover:bg-blue-900/30' 
                                : 'bg-zinc-800/50 text-zinc-500 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-300'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">{u.isVerified ? 'verified' : 'verified'}</span>
                            {u.isVerified ? 'Verified' : 'Unverified'}
                          </button>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${u.onboarded ? 'bg-emerald-900/10 text-emerald-500 border-emerald-900/20' : 'bg-amber-900/10 text-amber-500 border-amber-900/20'}`}>
                            {u.onboarded ? 'Active' : 'Pending'}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-zinc-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleUpdateUser(u.id, { onboarded: !u.onboarded })}
                              className="text-xs font-bold uppercase tracking-widest text-maroon-500 hover:text-white transition-colors"
                            >
                              {u.onboarded ? 'Suspend' : 'Activate'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(u.id)}
                              className="text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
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
                  <div className="p-12 text-center text-zinc-500">No users found</div>
                )}
              </div>
            </div>
          </div>
        );

      case 'campaigns':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 bg-[#1E1E1E] rounded-xl border border-[#333] p-4">
              <div className="flex gap-2">
                {['all', 'draft', 'active', 'paused', 'completed'].map(status => (
                  <button 
                    key={status}
                    onClick={() => setCampaignFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${campaignFilter === status ? 'bg-maroon-900 text-white' : 'bg-[#121212] text-zinc-500 border border-[#333] hover:text-white'}`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
              <div className="p-6 border-b border-[#333] flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Campaign Management</h3>
                <span className="text-zinc-500 text-sm">{allCampaigns.length} campaigns</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#333] text-zinc-500 text-[10px] uppercase font-bold tracking-widest">
                      <th className="p-4">Campaign</th>
                      <th className="p-4">Budget</th>
                      <th className="p-4">Platform</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Created</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#333]">
                    {allCampaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <div>
                            <p className="text-sm font-bold text-white">{c.title}</p>
                            <p className="text-[10px] text-zinc-500 truncate max-w-[200px]">{c.description}</p>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-white font-medium">${parseFloat(c.budget || 0).toLocaleString()}</td>
                        <td className="p-4 text-sm text-zinc-300 capitalize">{c.platform || '-'}</td>
                        <td className="p-4">
                          <select 
                            value={c.status} 
                            onChange={(e) => handleUpdateCampaign(c.id, { status: e.target.value })}
                            className="bg-[#121212] border border-[#333] rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="p-4 text-sm text-zinc-500">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '-'}</td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => handleUpdateCampaign(c.id, { status: c.status === 'active' ? 'paused' : 'active' })}
                            className="text-xs font-bold uppercase tracking-widest text-maroon-500 hover:text-white transition-colors"
                          >
                            {c.status === 'active' ? 'Pause' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {allCampaigns.length === 0 && (
                  <div className="p-12 text-center text-zinc-500">No campaigns found</div>
                )}
              </div>
            </div>
          </div>
        );

      case 'moderation':
        return (
          <div className="space-y-6">
            <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
              <div className="p-6 border-b border-[#333] flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Moderation Queue</h3>
                <span className="text-zinc-500 text-sm">{moderationQueue.length} pending items</span>
              </div>
              {moderationQueue.length > 0 ? (
                <div className="divide-y divide-[#333]">
                  {moderationQueue.map((item) => (
                    <div key={item.id} className="p-6 flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 bg-amber-900/20 text-amber-500 rounded text-[10px] font-bold uppercase">{item.targetType}</span>
                          <span className="text-zinc-500 text-xs">ID: {item.targetId}</span>
                        </div>
                        <p className="text-white text-sm mb-1">{item.reason || 'No reason provided'}</p>
                        <p className="text-zinc-500 text-xs">{new Date(item.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleModerateItem(item.id, 'approved')}
                          className="px-3 py-1.5 bg-emerald-900/20 text-emerald-500 rounded-lg text-xs font-bold hover:bg-emerald-900/40 transition-colors"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleModerateItem(item.id, 'rejected')}
                          className="px-3 py-1.5 bg-red-900/20 text-red-500 rounded-lg text-xs font-bold hover:bg-red-900/40 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-zinc-500">
                  <span className="material-symbols-outlined text-4xl mb-2 block">check_circle</span>
                  All clear! No items pending review.
                </div>
              )}
            </div>
          </div>
        );

      case 'content':
        return (
          <div className="space-y-6">
            <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-8 text-left space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-white text-xl font-bold">Site Content Editor</h3>
                <button onClick={() => setView('landing')} className="text-maroon-500 hover:text-white text-sm font-medium flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">visibility</span> Preview Site
                </button>
              </div>
              
              <div className="space-y-6">
                <h4 className="text-white font-semibold border-b border-[#333] pb-2">Hero Section</h4>
                <AdminInput label="Badge Text" value={siteContent.hero.badge} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, badge: v}})} />
                <AdminInput label="Title" value={siteContent.hero.title} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, title: v}})} />
                <AdminInput label="Gradient Text" value={siteContent.hero.titleGradient} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, titleGradient: v}})} />
                <AdminInput label="Subtitle" value={siteContent.hero.subtitle} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, subtitle: v}})} />
                <div className="grid grid-cols-2 gap-4">
                  <AdminInput label="Primary CTA" value={siteContent.hero.primaryCTA} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, primaryCTA: v}})} />
                  <AdminInput label="Secondary CTA" value={siteContent.hero.secondaryCTA} onChange={(v:string) => updateSiteContent({hero: {...siteContent.hero, secondaryCTA: v}})} />
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-white font-semibold border-b border-[#333] pb-2">Final CTA Section</h4>
                <AdminInput label="Title" value={siteContent.finalCTA.title} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, title: v}})} />
                <AdminInput label="Highlight" value={siteContent.finalCTA.highlight} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, highlight: v}})} />
                <AdminInput label="Subtitle" value={siteContent.finalCTA.subtitle} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, subtitle: v}})} />
                <AdminInput label="Button Text" value={siteContent.finalCTA.buttonText} onChange={(v:string) => updateSiteContent({finalCTA: {...siteContent.finalCTA, buttonText: v}})} />
              </div>

              <button 
                onClick={() => handleSaveSiteContent('hero', siteContent.hero)}
                className="bg-maroon-900 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-maroon-800 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        );

      case 'branding':
        return (
          <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-10 text-left space-y-10">
            <h3 className="text-white text-xl font-bold mb-8">Brand Customization</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ColorInput label="Primary Color" value={branding.primaryColor} onChange={(c:string) => updateBranding({primaryColor: c})} />
              <ColorInput label="Background Dark" value={branding.bgDark} onChange={(c:string) => updateBranding({bgDark: c})} />
              <ColorInput label="Accent Color" value={branding.accentColor} onChange={(c:string) => updateBranding({accentColor: c})} />
            </div>
            <p className="text-zinc-500 text-sm">Changes are applied in real-time. Click "Preview Site" to see the effects.</p>
            <button onClick={() => setView('landing')} className="bg-maroon-900 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-maroon-800 transition-colors">
              Preview Site
            </button>
          </div>
        );

      case 'dossiers':
        return (
          <div className="space-y-6">
            {selectedDossier && editingDossier ? (
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden">
                <div className="p-6 border-b border-[#333] flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button onClick={() => { setSelectedDossier(null); setEditingDossier(null); }} className="text-zinc-500 hover:text-white">
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Creator Dossier</h3>
                      <p className="text-xs text-zinc-500">{selectedDossier.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleVerifyUser(selectedDossier.id, !editingDossier.isVerified)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                        editingDossier.isVerified 
                          ? 'bg-blue-900/20 text-blue-400 border border-blue-900/30' 
                          : 'bg-zinc-800/50 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{editingDossier.isVerified ? 'verified' : 'shield'}</span>
                      {editingDossier.isVerified ? 'Verified' : 'Not Verified'}
                    </button>
                    <button
                      onClick={handleSaveDossier}
                      disabled={dossierSaving}
                      className="bg-maroon-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-maroon-800 disabled:opacity-50 flex items-center gap-2"
                    >
                      {dossierSaving ? <span className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <span className="material-symbols-outlined text-sm">save</span>}
                      Save Changes
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto">
                  <div className="flex items-start gap-6">
                    <div className="size-24 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                      <img src={selectedDossier.avatarUrl || `https://ui-avatars.com/api/?name=${selectedDossier.fullName}&background=7e1122&color=fff&size=200`} className="size-full object-cover" alt="" />
                    </div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <AdminInput label="Full Name" value={editingDossier.fullName} onChange={(v: string) => setEditingDossier({...editingDossier, fullName: v})} />
                      <AdminInput label="Handle" value={editingDossier.handle} onChange={(v: string) => setEditingDossier({...editingDossier, handle: v})} />
                      <AdminInput label="Location" value={editingDossier.location} onChange={(v: string) => setEditingDossier({...editingDossier, location: v})} />
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">Joined</span>
                        <p className="p-4 bg-[#121212] border border-[#333] rounded-xl text-white text-sm">{selectedDossier.createdAt ? new Date(selectedDossier.createdAt).toLocaleDateString() : '-'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">Bio</span>
                    <textarea 
                      className="w-full bg-[#121212] border border-[#333] rounded-xl p-4 text-white text-sm min-h-[100px] resize-none focus:border-maroon-600 outline-none"
                      value={editingDossier.bio}
                      onChange={e => setEditingDossier({...editingDossier, bio: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">Primary Niche</span>
                      <select 
                        className="w-full bg-[#121212] border border-[#333] rounded-xl p-4 text-white text-sm focus:border-maroon-600 outline-none appearance-none"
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
                    <AdminInput 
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
                    <AdminInput 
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

                  {editingDossier.extendedData?.platforms && Object.keys(editingDossier.extendedData.platforms).length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-white font-bold text-sm border-b border-[#333] pb-2">Connected Platforms</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(editingDossier.extendedData.platforms).map(([platform, data]: [string, any]) => (
                          <div key={platform} className="bg-[#121212] rounded-xl p-4 border border-[#333] space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-white font-bold capitalize">{platform}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <span className="text-zinc-500 text-[10px] uppercase">Handle</span>
                                <input
                                  type="text"
                                  className="w-full bg-[#1E1E1E] border border-[#333] rounded-lg p-2 text-white text-xs focus:border-maroon-600 outline-none"
                                  value={data.handle || ''}
                                  onChange={e => setEditingDossier({
                                    ...editingDossier,
                                    extendedData: {
                                      ...editingDossier.extendedData,
                                      platforms: {
                                        ...editingDossier.extendedData.platforms,
                                        [platform]: { ...data, handle: e.target.value }
                                      }
                                    }
                                  })}
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-zinc-500 text-[10px] uppercase">Followers</span>
                                <input
                                  type="text"
                                  className="w-full bg-[#1E1E1E] border border-[#333] rounded-lg p-2 text-white text-xs focus:border-maroon-600 outline-none"
                                  value={data.followers || data.reach || ''}
                                  onChange={e => setEditingDossier({
                                    ...editingDossier,
                                    extendedData: {
                                      ...editingDossier.extendedData,
                                      platforms: {
                                        ...editingDossier.extendedData.platforms,
                                        [platform]: { ...data, followers: e.target.value }
                                      }
                                    }
                                  })}
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-zinc-500 text-[10px] uppercase">Engagement</span>
                                <input
                                  type="text"
                                  className="w-full bg-[#1E1E1E] border border-[#333] rounded-lg p-2 text-white text-xs focus:border-maroon-600 outline-none"
                                  value={data.engagement || ''}
                                  onChange={e => setEditingDossier({
                                    ...editingDossier,
                                    extendedData: {
                                      ...editingDossier.extendedData,
                                      platforms: {
                                        ...editingDossier.extendedData.platforms,
                                        [platform]: { ...data, engagement: e.target.value }
                                      }
                                    }
                                  })}
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-zinc-500 text-[10px] uppercase">Profile Link</span>
                                <input
                                  type="text"
                                  className="w-full bg-[#1E1E1E] border border-[#333] rounded-lg p-2 text-white text-xs focus:border-maroon-600 outline-none"
                                  value={data.link || ''}
                                  onChange={e => setEditingDossier({
                                    ...editingDossier,
                                    extendedData: {
                                      ...editingDossier.extendedData,
                                      platforms: {
                                        ...editingDossier.extendedData.platforms,
                                        [platform]: { ...data, link: e.target.value }
                                      }
                                    }
                                  })}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {editingDossier.extendedData?.audience && (
                    <div className="space-y-3">
                      <h4 className="text-white font-bold text-sm border-b border-[#333] pb-2">Audience Insights</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {editingDossier.extendedData.audience.gender && (
                          <div className="bg-[#121212] rounded-xl p-4 border border-[#333]">
                            <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Gender</p>
                            <div className="flex gap-4 text-sm">
                              <span className="text-white">Female: <span className="font-bold text-pink-400">{editingDossier.extendedData.audience.gender.female}%</span></span>
                              <span className="text-white">Male: <span className="font-bold text-blue-400">{editingDossier.extendedData.audience.gender.male}%</span></span>
                            </div>
                          </div>
                        )}
                        {editingDossier.extendedData.audience.geo && (
                          <div className="bg-[#121212] rounded-xl p-4 border border-[#333] md:col-span-2">
                            <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Top Locations</p>
                            <div className="flex flex-wrap gap-2">
                              {editingDossier.extendedData.audience.geo.map((loc: any, i: number) => (
                                <span key={i} className="px-2 py-1 bg-zinc-800 rounded text-xs text-white">{loc.country}: <span className="font-bold">{loc.percent}%</span></span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {editingDossier.extendedData?.services && editingDossier.extendedData.services.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-white font-bold text-sm border-b border-[#333] pb-2">Services & Rates</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {editingDossier.extendedData.services.map((service: any) => (
                          <div key={service.id} className="bg-[#121212] rounded-xl p-4 border border-[#333]">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-white font-bold">{service.name || 'Unnamed Service'}</span>
                              <span className="text-maroon-400 font-bold">${service.price || '0'}</span>
                            </div>
                            <p className="text-zinc-500 text-xs mb-2">{service.description || 'No description'}</p>
                            <div className="flex flex-wrap gap-2 text-xs">
                              {service.deliverables && <span className="px-2 py-0.5 bg-zinc-800 rounded text-zinc-400">{service.deliverables}</span>}
                              {service.timeline && <span className="px-2 py-0.5 bg-zinc-800 rounded text-zinc-400">{service.timeline}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h4 className="text-white font-bold text-sm border-b border-[#333] pb-2">Contact Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <AdminInput 
                        label="Contact Email" 
                        value={editingDossier.extendedData?.contact?.email || selectedDossier?.email || ''} 
                        onChange={(v: string) => setEditingDossier({
                          ...editingDossier,
                          extendedData: {
                            ...editingDossier.extendedData,
                            contact: { ...editingDossier.extendedData?.contact, email: v }
                          }
                        })} 
                      />
                      <AdminInput 
                        label="WhatsApp" 
                        value={editingDossier.extendedData?.contact?.whatsapp || ''} 
                        onChange={(v: string) => setEditingDossier({
                          ...editingDossier,
                          extendedData: {
                            ...editingDossier.extendedData,
                            contact: { ...editingDossier.extendedData?.contact, whatsapp: v }
                          }
                        })} 
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-white font-bold text-sm border-b border-[#333] pb-2">Past Clients</h4>
                    <AdminInput 
                      label="Past Clients (comma separated)" 
                      value={(editingDossier.extendedData?.pastClients || []).join(', ')} 
                      onChange={(v: string) => setEditingDossier({
                        ...editingDossier,
                        extendedData: {
                          ...editingDossier.extendedData,
                          pastClients: v.split(',').map((s: string) => s.trim()).filter(Boolean)
                        }
                      })} 
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
                <div className="p-6 border-b border-[#333] flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Creator Dossiers</h3>
                    <p className="text-xs text-zinc-500">View and manage detailed creator profiles</p>
                  </div>
                  <span className="text-zinc-500 text-sm">{creatorUsers.length} creators</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                  {creatorUsers.map((user) => (
                    <div key={user.id} className="bg-[#121212] rounded-xl border border-[#333] p-4 hover:border-maroon-900/50 transition-colors">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative">
                          <img src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.fullName}&background=7e1122&color=fff`} className="size-12 rounded-full object-cover" alt="" />
                          {user.isVerified && (
                            <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-0.5 border-2 border-[#121212]">
                              <span className="material-symbols-outlined text-[10px]">verified</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="text-white font-bold truncate">{user.fullName}</p>
                          <p className="text-zinc-500 text-xs truncate">{user.handle}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs mb-4">
                        <span className="text-zinc-500">{user.location || 'No location'}</span>
                        <span className={`px-2 py-0.5 rounded font-bold ${user.onboarded ? 'bg-emerald-900/20 text-emerald-500' : 'bg-amber-900/20 text-amber-500'}`}>
                          {user.onboarded ? 'Active' : 'Pending'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                        <div className="bg-[#1E1E1E] rounded-lg p-2 text-center">
                          <p className="text-zinc-500 mb-0.5">Niche</p>
                          <p className="text-white font-medium truncate">{user.extendedData?.niche?.primary || '-'}</p>
                        </div>
                        <div className="bg-[#1E1E1E] rounded-lg p-2 text-center">
                          <p className="text-zinc-500 mb-0.5">Reach</p>
                          <p className="text-white font-medium">{user.extendedData?.stats?.totalReach || '0'}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleOpenDossier(user)}
                        className="w-full py-2.5 bg-maroon-900/20 text-maroon-400 rounded-lg text-xs font-bold hover:bg-maroon-900/40 transition-colors flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-sm">folder_open</span>
                        View Dossier
                      </button>
                    </div>
                  ))}
                  {creatorUsers.length === 0 && (
                    <div className="col-span-full py-12 text-center text-zinc-500">
                      <span className="material-symbols-outlined text-4xl mb-2 block">person_off</span>
                      No creators found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-6 text-left">
                <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Total Users</p>
                <p className="text-3xl font-bold text-white">{stats?.users?.total || 0}</p>
                <p className="text-sm text-zinc-500 mt-1">{stats?.users?.creators || 0} creators, {stats?.users?.brands || 0} brands</p>
              </div>
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-6 text-left">
                <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Total Campaigns</p>
                <p className="text-3xl font-bold text-white">{stats?.campaigns?.total || 0}</p>
                <p className="text-sm text-zinc-500 mt-1">{stats?.campaigns?.active || 0} active, {stats?.campaigns?.completed || 0} completed</p>
              </div>
              <div className="bg-[#1E1E1E] rounded-xl border border-[#333] p-6 text-left">
                <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Total Revenue</p>
                <p className="text-3xl font-bold text-white">${parseFloat(stats?.payments?.totalAmount || 0).toLocaleString()}</p>
                <p className="text-sm text-zinc-500 mt-1">${parseFloat(stats?.payments?.releasedAmount || 0).toLocaleString()} released</p>
              </div>
            </div>
          </div>
        );

      case 'audit':
        return (
          <div className="bg-[#1E1E1E] rounded-xl border border-[#333] overflow-hidden text-left">
            <div className="p-6 border-b border-[#333] flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Audit Logs</h3>
              <button onClick={fetchAuditLogs} className="text-maroon-500 text-sm font-medium">Refresh</button>
            </div>
            <div className="divide-y divide-[#333] max-h-[600px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-start justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">{log.action}</p>
                    <p className="text-zinc-500 text-xs">{log.targetType ? `${log.targetType}: ${log.targetId}` : 'System action'}</p>
                  </div>
                  <p className="text-zinc-600 text-xs">{new Date(log.createdAt).toLocaleString()}</p>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div className="p-12 text-center text-zinc-500">No audit logs yet</div>
              )}
            </div>
          </div>
        );

      default:
        return <div className="py-20 text-zinc-500 font-bold uppercase tracking-widest bg-white/5 rounded-xl border border-dashed border-[#333] text-center">Module Coming Soon</div>;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#121212] font-display text-white">
      <aside className="hidden md:flex flex-col w-64 bg-[#1A1A1A] border-r border-[#333] flex-shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="aspect-square rounded-lg size-10 flex items-center justify-center overflow-hidden">
            <img src="/logo.png" alt="Content Africa" className="w-full h-full object-contain" />
          </div>
          <div className="flex flex-col text-left">
            <h1 className="text-white text-base font-bold leading-none mb-1">Content Africa</h1>
            <p className="text-zinc-500 text-[10px] uppercase tracking-wide font-medium">Admin Console</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          <AdminSidebarItem icon="dashboard" label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setTab('dashboard')} />
          <AdminSidebarItem icon="group" label="Users" active={activeTab === 'users'} onClick={() => setTab('users')} badge={String(stats?.users?.total || 0)} />
          <AdminSidebarItem icon="folder_shared" label="Creator Dossiers" active={activeTab === 'dossiers'} onClick={() => setTab('dossiers')} badge={String(creatorUsers.length)} />
          <AdminSidebarItem icon="campaign" label="Campaigns" active={activeTab === 'campaigns'} onClick={() => setTab('campaigns')} />
          <AdminSidebarItem icon="verified_user" label="Moderation" active={activeTab === 'moderation'} onClick={() => setTab('moderation')} badge={stats?.moderation?.pending > 0 ? String(stats.moderation.pending) : undefined} />
          <AdminSidebarItem icon="analytics" label="Analytics" active={activeTab === 'analytics'} onClick={() => { setTab('analytics'); fetchAnalytics(); }} />
          <div className="h-px bg-[#333] my-4 mx-2"></div>
          <AdminSidebarItem icon="edit_note" label="Site Content" active={activeTab === 'content'} onClick={() => setTab('content')} />
          <AdminSidebarItem icon="palette" label="Branding" active={activeTab === 'branding'} onClick={() => setTab('branding')} />
          <AdminSidebarItem icon="history" label="Audit Logs" active={activeTab === 'audit'} onClick={() => { setTab('audit'); fetchAuditLogs(); }} />
        </nav>
        <div className="p-4 border-t border-[#333]">
           <button onClick={logout} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors w-full">
             <div className="size-8 rounded-full bg-[#333] flex items-center justify-center border border-[#444]"><span className="material-symbols-outlined text-sm text-zinc-400">person</span></div>
             <div className="flex flex-col overflow-hidden text-left"><p className="text-white text-sm font-medium truncate">{userName || 'Admin'}</p><p className="text-zinc-600 text-[10px] truncate">Administrator</p></div>
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full bg-[#121212] relative overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#333] h-16 px-6 bg-[#121212]/80 backdrop-blur-sm z-20 shrink-0">
          <div className="relative w-full max-w-md hidden md:block">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-zinc-500 text-[20px]">search</span></span>
            <input className="block w-full pl-10 pr-3 py-2 border border-[#333] rounded-lg leading-5 bg-[#1E1E1E] text-white placeholder-zinc-500 focus:outline-none focus:border-maroon-600 sm:text-sm transition-all" placeholder="Search..." type="text"/>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={fetchAllData} className="text-zinc-500 hover:text-white" title="Refresh data">
              <span className="material-symbols-outlined">refresh</span>
            </button>
            <button onClick={() => setView('landing')} className="text-maroon-600 hover:text-white border border-maroon-900/20 bg-maroon-900/10 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all">Exit Admin</button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, subtext, warning, icon }: any) => (
  <div className="bg-[#1E1E1E] rounded-xl p-5 border border-[#333] shadow-sm text-left group hover:border-[#444] transition-colors">
    <div className="flex justify-between items-start mb-4">
      <div><p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">{label}</p><h3 className="text-white text-2xl font-bold mt-1">{value}</h3></div>
      <div className="p-2 bg-[#121212] rounded-lg border border-[#333]"><span className="material-symbols-outlined text-zinc-500 text-[20px]">{icon}</span></div>
    </div>
    <div className="flex items-center text-xs">
      <span className={`${warning ? 'text-amber-500' : 'text-zinc-400'} font-medium`}>{subtext}</span>
    </div>
  </div>
);

const ColorInput = ({ label, value, onChange }: any) => (
  <div className="flex flex-col items-center gap-2">
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer size-10 rounded-full appearance-none border-none p-0 overflow-hidden bg-transparent" />
    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{label}</span>
  </div>
);

const AdminInput = ({ label, value, onChange }: any) => (
  <label className="block space-y-2">
    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">{label}</span>
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-[#121212] border border-[#333] rounded-xl p-4 text-white text-sm focus:border-maroon-600 outline-none transition-all" />
  </label>
);
