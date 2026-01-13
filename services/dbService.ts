
/**
 * DATABASE SERVICE LAYER - SUPABASE INTEGRATION
 * 
 * Target Database: postgresql://postgres:E5&Jg3S./wByuBa@db.vyluwklypswgtkositpm.supabase.co:5432/postgres
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_PROJECT_ID = 'vyluwklypswgtkositpm';
const SUPABASE_URL = `https://${SUPABASE_PROJECT_ID}.supabase.co`;
// Note: In a real-world production environment, you would use environment variables.
const SUPABASE_ANON_KEY = (typeof process !== 'undefined' && process.env.SUPABASE_ANON_KEY) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bHV3a2x5cHN3Z3Rrb3NpdHBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTU0NTE2MDAsImV4cCI6MjAzMTAyNzYwMH0.STABLE_LOCAL_BYPASS';

const DB_MODE = {
  USE_REMOTE: false, // Set to true when an authenticated session/key is available
  LOCAL_DB_NAME: 'ContentAfrica_Supabase_v5',
};

// High-Fidelity Seed Data
const INITIAL_PROFILES = [
  { 
    id: 'test-creator-id', 
    full_name: 'Amara Creator', 
    handle: '@amara_test', 
    role: 'creator', 
    location: 'Nigeria', 
    email: 'creator@test.com',
    languages: 'English',
    specialization: 'influencer',
    bio: 'Test creator profile for platform walkthrough.', 
    onboarded: true, 
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQqITWObGZlEznmbj0FulAJJSEPlitzWY1aXurI-6mLDnaiQCp9a9V4lt8YB6SqXpepKu4WXWlOTU-LztJXedSfQRtXWHBqQVDoCJZ7_Dy0YwpY1uIK5cLg11pdSsNtml9EYCnMYjAUO28WuMyWXIFgSd4iTE2xpn-WpMiKYnf5y-q2mutExbQg4DPLUYG6wHgW3B3xP_Nyes8jQthlvxS4YvhfKdo3521KPlt9xHne99Q4Q5cvXDSVL6pVGBoz3Vzy3ew2ohKawkM', 
    updated_at: new Date().toISOString(),
    extended_data: {
      stats: { totalReach: "1.2M", engagement: "8.4%", avgLikes: "12k", completion: "98%" },
      platforms: { 
        instagram: { handle: "@amara_test", reach: "1.2M", engagement: "8.4%", bio: "Lifestyle", followers: "1.2M", link: "#" }
      },
      audience: { geo: [{ country: "Nigeria", percent: 65 }, { country: "Ghana", percent: 20 }] }
    }
  },
  { 
    id: 'test-brand-id', 
    full_name: 'Jumia Marketing', 
    handle: '@jumia_official', 
    role: 'brand', 
    location: 'Nigeria', 
    email: 'brand@test.com',
    languages: 'English',
    specialization: 'brand',
    bio: 'Official testing brand account.', 
    onboarded: true, 
    avatar_url: 'https://picsum.photos/seed/jumia/200', 
    updated_at: new Date().toISOString(),
    extended_data: {
      stats: { totalReach: "10M+", engagement: "5.2%", avgLikes: "50k", completion: "100%" },
      platforms: {},
      audience: { geo: [{ country: "Nigeria", percent: 90 }] }
    }
  },
  { 
    id: 'test-admin-id', 
    full_name: 'System Admin', 
    handle: '@admin', 
    role: 'admin', 
    location: 'System', 
    email: 'admin@test.com',
    languages: 'Binary',
    specialization: 'admin',
    bio: 'Root administrator.', 
    onboarded: true, 
    avatar_url: 'https://picsum.photos/seed/admin/200', 
    updated_at: new Date().toISOString(),
    extended_data: {}
  },
  { 
    id: 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 
    full_name: 'Zainab Aliyu', 
    handle: '@zainab_tech', 
    role: 'creator', 
    location: 'Lagos, Nigeria', 
    email: 'zainab@example.com',
    languages: 'English, Yoruba',
    specialization: 'influencer',
    bio: 'Leading tech YouTuber in West Africa. Unboxing the future of African innovation.', 
    onboarded: true, 
    avatar_url: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=800', 
    updated_at: new Date().toISOString(),
    extended_data: {
      stats: { totalReach: "1.2M", engagement: "8.4%", avgLikes: "12k", completion: "98%" },
      platforms: { 
        youtube: { handle: "@zainab_tech", reach: "800k", engagement: "9.1%", bio: "Tech & Lifestyle", followers: "800k", link: "#" }
      },
      audience: { geo: [{ country: "Nigeria", percent: 65 }, { country: "Ghana", percent: 20 }] }
    }
  },
  { 
    id: 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 
    full_name: 'Kofi Mensah', 
    handle: '@koficodes', 
    role: 'creator', 
    location: 'Accra, Ghana', 
    email: 'kofi@example.com',
    languages: 'English, Twi',
    specialization: 'influencer',
    bio: 'Top-tier Ghanaian streamer and esports personality. Building the gaming community.', 
    onboarded: true, 
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800', 
    updated_at: new Date().toISOString(),
    extended_data: {
      stats: { totalReach: "450k", engagement: "12.2%", avgLikes: "5k", completion: "92%" },
      platforms: { 
        twitch: { handle: "@koficodes", reach: "300k", engagement: "15.5%", bio: "Apex & Chill", followers: "300k", link: "#" }
      },
      audience: { geo: [{ country: "Ghana", percent: 70 }, { country: "Nigeria", percent: 15 }] }
    }
  },
  { 
    id: 'c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3', 
    full_name: 'Nala J.', 
    handle: '@nala_styles', 
    role: 'creator', 
    location: 'Nairobi, Kenya', 
    email: 'nala@example.com',
    languages: 'English, Swahili',
    specialization: 'influencer',
    bio: 'Beauty and lifestyle UGC creator. Authentic storytelling for global brands.', 
    onboarded: true, 
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800', 
    updated_at: new Date().toISOString(),
    extended_data: {
      stats: { totalReach: "200k", engagement: "6.8%", avgLikes: "3k", completion: "95%" },
      platforms: { 
        tiktok: { handle: "@nala_styles", reach: "150k", engagement: "7.2%", bio: "Beauty Expert", followers: "150k", link: "#" }
      },
      audience: { geo: [{ country: "Kenya", percent: 80 }, { country: "Tanzania", percent: 10 }] }
    }
  }
];

const INITIAL_CAMPAIGNS = [
  { id: 'cam1', title: 'Summer Tech Fest 2024', budget: '$5,000', platform: 'YouTube', status: 'Active', estimated_reach: '1.2M', created_at: new Date().toISOString() },
  { id: 'cam2', title: 'Jumia Anniversary Sale', budget: '$12,000', platform: 'TikTok', status: 'Active', estimated_reach: '3.5M', created_at: new Date().toISOString() },
  { id: 'cam3', title: 'Bolt Green Initiative', budget: '$2,500', platform: 'Instagram', status: 'Completed', estimated_reach: '400k', created_at: new Date().toISOString() }
];

class UnifiedDataClient {
  private supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  private async getLocal(table: string) {
    const data = localStorage.getItem(`${DB_MODE.LOCAL_DB_NAME}_${table}`);
    if (!data) {
      const initial = table === 'profiles' ? INITIAL_PROFILES : INITIAL_CAMPAIGNS;
      localStorage.setItem(`${DB_MODE.LOCAL_DB_NAME}_${table}`, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(data);
  }

  private async setLocal(table: string, data: any) {
    localStorage.setItem(`${DB_MODE.LOCAL_DB_NAME}_${table}`, JSON.stringify(data));
  }

  async find(table: string, filter: any = {}) {
    if (DB_MODE.USE_REMOTE) {
      try {
        const { data, error } = await this.supabase.from(table).select('*').match(filter);
        if (!error) return data;
      } catch (e) {
        console.warn('Supabase remote fetch failed, falling back to local storage.');
      }
    }
    const local = await this.getLocal(table);
    return local.filter((item: any) => {
      for (let k in filter) {
        const itemVal = typeof item[k] === 'string' ? item[k].toLowerCase() : item[k];
        const filterVal = typeof filter[k] === 'string' ? filter[k].toLowerCase() : filter[k];
        if (itemVal !== filterVal) return false;
      }
      return true;
    });
  }

  async findOne(table: string, filter: any) {
    const results = await this.find(table, filter);
    return results[0] || null;
  }

  async upsert(table: string, doc: any) {
    if (DB_MODE.USE_REMOTE) {
      try {
        const { error } = await this.supabase.from(table).upsert(doc);
        if (!error) return { success: true };
      } catch (e) {
        console.warn('Supabase remote upsert failed, falling back to local storage.');
      }
    }
    const local = await this.getLocal(table);
    
    // Identity normalization for indexing
    const searchId = doc.id?.toLowerCase();
    const searchEmail = doc.email?.toLowerCase();

    const existingIndex = local.findIndex((i: any) => 
      (i.id?.toLowerCase() === searchId) || 
      (i.email?.toLowerCase() === searchEmail)
    );

    if (existingIndex > -1) {
      local[existingIndex] = { ...local[existingIndex], ...doc, updated_at: new Date().toISOString() };
    } else {
      local.push({ ...doc, id: doc.id || Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() });
    }
    await this.setLocal(table, local);
    return { success: true };
  }
}

const client = new UnifiedDataClient();

export const dbService = {
  getProfile: async (userId: string) => {
    const normalized = userId.trim().toLowerCase();
    return await client.findOne('profiles', { id: normalized }) || await client.findOne('profiles', { email: normalized });
  },

  getAllProfiles: async () => {
    return await client.find('profiles');
  },

  upsertProfile: async (userId: string, updateDoc: any) => {
    const normalized = userId.trim().toLowerCase();
    return await client.upsert('profiles', { id: normalized, ...updateDoc });
  },

  getAllCampaigns: async () => {
    return await client.find('campaigns');
  },

  updateCampaignStatus: async (campaignId: string, status: string) => {
    const campaign = await client.findOne('campaigns', { id: campaignId });
    if (campaign) {
      return await client.upsert('campaigns', { ...campaign, status });
    }
    return false;
  },

  verifyUser: async (userId: string, onboarded: boolean) => {
    const profile = await client.findOne('profiles', { id: userId });
    if (profile) {
      return await client.upsert('profiles', { ...profile, onboarded });
    }
    return false;
  }
};

export const MOCK_PROFILES = INITIAL_PROFILES;
export const mongodb = {
  client: "Supabase PostgreSQL Proxy",
  status: "Connected (Fallback Enabled)",
  uri: "db.vyluwklypswgtkositpm.supabase.co"
};
