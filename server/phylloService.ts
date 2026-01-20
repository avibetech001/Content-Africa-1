import { Request, Response, Express } from "express";

const PHYLLO_API_URL = process.env.NODE_ENV === 'production' 
  ? 'https://api.getphyllo.com' 
  : 'https://api.sandbox.getphyllo.com';

const PHYLLO_CLIENT_ID = process.env.PHYLLO_API_KEY || '';
const PHYLLO_CLIENT_SECRET = process.env.PHYLLO_CLIENT_SECRET || '';

const WORK_PLATFORM_IDS: Record<string, string> = {
  instagram: '9bb8913b-ddd9-430b-a66a-d74d846e6c66',
  tiktok: 'de55aeec-0dc8-4119-bf90-16b3d1f0c987',
  youtube: '14d9ddf5-51c6-415e-bde6-f8ed36ad7054',
  twitter: '7645460a-96e0-4192-a3ce-a1fc30641f72'
};

async function getPhylloAuthHeader(): Promise<string> {
  const credentials = Buffer.from(`${PHYLLO_CLIENT_ID}:${PHYLLO_CLIENT_SECRET}`).toString('base64');
  return `Basic ${credentials}`;
}

export async function createPhylloUser(externalId: string, name: string): Promise<{ userId: string; token: string } | null> {
  try {
    const authHeader = await getPhylloAuthHeader();
    
    const response = await fetch(`${PHYLLO_API_URL}/v1/users`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        external_id: externalId,
        name: name
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Phyllo user creation failed:', error);
      return null;
    }

    const userData = await response.json();
    
    const tokenResponse = await fetch(`${PHYLLO_API_URL}/v1/sdk-tokens`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user_id: userData.id,
        products: ['IDENTITY', 'ENGAGEMENT']
      })
    });

    if (!tokenResponse.ok) {
      console.error('Phyllo token creation failed');
      return null;
    }

    const tokenData = await tokenResponse.json();
    
    return {
      userId: userData.id,
      token: tokenData.sdk_token
    };
  } catch (error) {
    console.error('Phyllo error:', error);
    return null;
  }
}

export async function getPhylloAccounts(userId: string): Promise<any[]> {
  try {
    const authHeader = await getPhylloAuthHeader();
    
    const response = await fetch(`${PHYLLO_API_URL}/v1/accounts?user_id=${userId}`, {
      headers: {
        'Authorization': authHeader
      }
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Failed to fetch Phyllo accounts:', error);
    return [];
  }
}

export async function getPhylloProfiles(userId: string): Promise<any[]> {
  try {
    const authHeader = await getPhylloAuthHeader();
    
    const response = await fetch(`${PHYLLO_API_URL}/v1/profiles?user_id=${userId}`, {
      headers: {
        'Authorization': authHeader
      }
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Failed to fetch Phyllo profiles:', error);
    return [];
  }
}

export async function getPhylloEngagement(accountId: string): Promise<any | null> {
  try {
    const authHeader = await getPhylloAuthHeader();
    
    const response = await fetch(`${PHYLLO_API_URL}/v1/social/contents?account_id=${accountId}&limit=20`, {
      headers: {
        'Authorization': authHeader
      }
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const contents = data.data || [];
    
    if (contents.length === 0) return null;
    
    let totalLikes = 0;
    let totalViews = 0;
    let totalComments = 0;
    
    contents.forEach((content: any) => {
      totalLikes += content.engagement?.like_count || 0;
      totalViews += content.engagement?.view_count || 0;
      totalComments += content.engagement?.comment_count || 0;
    });
    
    const avgLikes = Math.round(totalLikes / contents.length);
    const avgViews = Math.round(totalViews / contents.length);
    
    return {
      avgLikes,
      avgViews,
      totalPosts: contents.length
    };
  } catch (error) {
    console.error('Failed to fetch engagement:', error);
    return null;
  }
}

export function setupPhylloRoutes(app: Express) {
  app.post('/api/phyllo/create-user', async (req: Request, res: Response) => {
    const sessionUser = (req.session as any)?.user;
    if (!sessionUser?.claims?.sub) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { name } = req.body;
    const externalId = sessionUser.claims.sub;

    if (!PHYLLO_CLIENT_ID || !PHYLLO_CLIENT_SECRET) {
      return res.status(500).json({ 
        message: 'Phyllo not configured',
        fallback: true
      });
    }

    const result = await createPhylloUser(externalId, name || 'User');
    
    if (!result) {
      return res.status(500).json({ 
        message: 'Failed to create Phyllo user',
        fallback: true
      });
    }

    res.json({
      userId: result.userId,
      token: result.token,
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox'
    });
  });

  app.get('/api/phyllo/profiles', async (req: Request, res: Response) => {
    const sessionUser = (req.session as any)?.user;
    if (!sessionUser?.claims?.sub) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { phylloUserId } = req.query;
    
    if (!phylloUserId || typeof phylloUserId !== 'string') {
      return res.status(400).json({ message: 'Phyllo user ID required' });
    }

    const [profiles, accounts] = await Promise.all([
      getPhylloProfiles(phylloUserId),
      getPhylloAccounts(phylloUserId)
    ]);
    
    const accountMap = new Map<string, any>();
    accounts.forEach((account: any) => {
      const platformName = account.work_platform?.name?.toLowerCase();
      if (platformName) {
        accountMap.set(platformName, account);
      }
    });
    
    const formattedProfiles = profiles.map((profile: any) => {
      const platform = profile.work_platform?.name?.toLowerCase() || 'unknown';
      const account = accountMap.get(platform);
      
      return {
        id: profile.id,
        accountId: account?.id || null,
        platform: platform,
        platformId: profile.work_platform?.id,
        username: profile.username,
        fullName: profile.full_name,
        profileUrl: profile.url,
        imageUrl: profile.image_url,
        followers: profile.reputation?.follower_count || 0,
        following: profile.reputation?.following_count || 0,
        isVerified: profile.is_verified
      };
    });

    res.json(formattedProfiles);
  });

  app.get('/api/phyllo/engagement/:accountId', async (req: Request, res: Response) => {
    const sessionUser = (req.session as any)?.user;
    if (!sessionUser?.claims?.sub) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const accountId = req.params.accountId as string;
    const engagement = await getPhylloEngagement(accountId);

    if (!engagement) {
      return res.status(404).json({ message: 'No engagement data found' });
    }

    res.json(engagement);
  });

  app.get('/api/phyllo/config', (_req: Request, res: Response) => {
    res.json({
      configured: !!(PHYLLO_CLIENT_ID && PHYLLO_CLIENT_SECRET),
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox'
    });
  });
}
