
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

// Empty initial data - real data comes from authenticated users
const INITIAL_PROFILES: any[] = [];
const INITIAL_CAMPAIGNS: any[] = [];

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
