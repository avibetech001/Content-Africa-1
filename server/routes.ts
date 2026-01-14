import type { Express } from "express";
import { db } from "./db";
import { profiles, campaigns, campaignApplications, messages, payments, analytics, proposals } from "../shared/schema";
import { eq, desc, and, or } from "drizzle-orm";
import { isAuthenticated } from "./replit_integrations/auth";

export function registerRoutes(app: Express): void {
  app.post("/api/verify-admin-code", (req, res) => {
    const { code } = req.body;
    const adminCode = process.env.ADMIN_SECRET_CODE;
    
    if (!adminCode) {
      return res.status(500).json({ valid: false, message: "Admin registration not configured" });
    }
    
    if (code === adminCode) {
      return res.json({ valid: true });
    }
    
    return res.json({ valid: false });
  });
  app.get("/api/profiles", async (req, res) => {
    try {
      const allProfiles = await db.select().from(profiles).where(eq(profiles.role, "creator"));
      res.json(allProfiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      res.status(500).json({ message: "Failed to fetch profiles" });
    }
  });

  app.get("/api/profiles/:id", async (req, res) => {
    try {
      const [profile] = await db.select().from(profiles).where(eq(profiles.id, req.params.id));
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/profiles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let { adminCode, ...bodyData } = req.body;
      
      if (bodyData.role === 'admin') {
        const serverAdminCode = process.env.ADMIN_SECRET_CODE;
        if (!serverAdminCode || adminCode !== serverAdminCode) {
          return res.status(403).json({ message: "Invalid admin authorization code" });
        }
      }
      
      const profileData = {
        ...bodyData,
        id: userId,
        userId: userId,
        email: req.user.claims.email,
      };
      
      const [profile] = await db.insert(profiles).values(profileData).onConflictDoUpdate({
        target: profiles.id,
        set: { ...profileData, updatedAt: new Date() },
      }).returning();
      
      res.json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.put("/api/profiles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileId = req.params.id;
      
      const [existingProfile] = await db.select().from(profiles).where(eq(profiles.id, profileId));
      if (!existingProfile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      if (existingProfile.userId !== userId && existingProfile.id !== userId) {
        const [userProfile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
        if (!userProfile || userProfile.role !== 'admin') {
          return res.status(403).json({ message: "Not authorized to update this profile" });
        }
      }
      
      const { adminCode, ...bodyData } = req.body;
      
      if (bodyData.role === 'admin') {
        const serverAdminCode = process.env.ADMIN_SECRET_CODE;
        if (!serverAdminCode || adminCode !== serverAdminCode) {
          return res.status(403).json({ message: "Cannot assign admin role without valid authorization code" });
        }
      }
      
      const [profile] = await db.update(profiles)
        .set({ ...bodyData, updatedAt: new Date() })
        .where(eq(profiles.id, req.params.id))
        .returning();
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/campaigns", async (req, res) => {
    try {
      const allCampaigns = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
      res.json(allCampaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/campaigns/:id", async (req, res) => {
    try {
      const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, req.params.id));
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error fetching campaign:", error);
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  app.post("/api/campaigns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [campaign] = await db.insert(campaigns).values({
        ...req.body,
        brandId: userId,
      }).returning();
      res.json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  app.put("/api/campaigns/:id", isAuthenticated, async (req, res) => {
    try {
      const [campaign] = await db.update(campaigns)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(campaigns.id, req.params.id))
        .returning();
      res.json(campaign);
    } catch (error) {
      console.error("Error updating campaign:", error);
      res.status(500).json({ message: "Failed to update campaign" });
    }
  });

  app.post("/api/campaigns/:id/apply", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [application] = await db.insert(campaignApplications).values({
        campaignId: req.params.id,
        creatorId: userId,
        proposedRate: req.body.proposedRate,
        pitch: req.body.pitch,
      }).returning();
      res.json(application);
    } catch (error) {
      console.error("Error applying to campaign:", error);
      res.status(500).json({ message: "Failed to apply to campaign" });
    }
  });

  app.get("/api/my/applications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const applications = await db.select().from(campaignApplications).where(eq(campaignApplications.creatorId, userId));
      res.json(applications);
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get("/api/my/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userMessages = await db.select().from(messages)
        .where(eq(messages.receiverId, userId))
        .orderBy(desc(messages.createdAt));
      res.json(userMessages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [message] = await db.insert(messages).values({
        senderId: userId,
        receiverId: req.body.receiverId,
        campaignId: req.body.campaignId,
        content: req.body.content,
      }).returning();
      res.json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get("/api/my/payments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userPayments = await db.select().from(payments).where(eq(payments.toProfileId, userId));
      res.json(userPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.get("/api/my/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAnalytics = await db.select().from(analytics).where(eq(analytics.profileId, userId));
      res.json(userAnalytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/my/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/proposals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const [userProfile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      if (!userProfile || userProfile.role !== 'brand') {
        return res.status(403).json({ message: "Only brands can send proposals" });
      }
      
      const [proposal] = await db.insert(proposals).values({
        brandId: userId,
        creatorId: req.body.creatorId,
        title: req.body.title,
        description: req.body.description,
        budget: req.body.budget,
        deliverables: req.body.deliverables,
        timeline: req.body.timeline,
        brandNotes: req.body.brandNotes,
        status: 'pending',
      }).returning();
      res.json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.get("/api/my/proposals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userProposals = await db.select().from(proposals)
        .where(or(eq(proposals.creatorId, userId), eq(proposals.brandId, userId)))
        .orderBy(desc(proposals.createdAt));
      res.json(userProposals);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ message: "Failed to fetch proposals" });
    }
  });

  app.get("/api/my/proposals/received", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const received = await db.select().from(proposals)
        .where(eq(proposals.creatorId, userId))
        .orderBy(desc(proposals.createdAt));
      res.json(received);
    } catch (error) {
      console.error("Error fetching received proposals:", error);
      res.status(500).json({ message: "Failed to fetch received proposals" });
    }
  });

  app.get("/api/my/proposals/sent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sent = await db.select().from(proposals)
        .where(eq(proposals.brandId, userId))
        .orderBy(desc(proposals.createdAt));
      res.json(sent);
    } catch (error) {
      console.error("Error fetching sent proposals:", error);
      res.status(500).json({ message: "Failed to fetch sent proposals" });
    }
  });

  app.put("/api/proposals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const [proposal] = await db.update(proposals)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(proposals.id, req.params.id))
        .returning();
      res.json(proposal);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(500).json({ message: "Failed to update proposal" });
    }
  });

  app.put("/api/proposals/:id/respond", isAuthenticated, async (req: any, res) => {
    try {
      const { status, creatorResponse } = req.body;
      const [proposal] = await db.update(proposals)
        .set({ status, creatorResponse, updatedAt: new Date() })
        .where(eq(proposals.id, req.params.id))
        .returning();
      res.json(proposal);
    } catch (error) {
      console.error("Error responding to proposal:", error);
      res.status(500).json({ message: "Failed to respond to proposal" });
    }
  });
}
