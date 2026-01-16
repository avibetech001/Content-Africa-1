import type { Express } from "express";
import { db } from "./db";
import { profiles, campaigns, campaignApplications, messages, payments, analytics, proposals, courses, courseLessons, courseProgress, lessonProgress } from "../shared/schema";
import { eq, desc, and, or, asc } from "drizzle-orm";
import { isAuthenticated } from "./replit_integrations/auth";
import { paystackService } from "./paystackService";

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

  app.put("/api/campaigns/:id", isAuthenticated, async (req: any, res) => {
    try {
      const campaignId = req.params.id as string;
      const [campaign] = await db.update(campaigns)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(campaigns.id, campaignId))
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

  app.get("/api/campaigns/:id/applications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaignId = req.params.id as string;
      
      const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, campaignId));
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      if (campaign.brandId !== userId) {
        return res.status(403).json({ message: "You can only view applications for your own campaigns" });
      }
      
      const applications = await db.select({
        application: campaignApplications,
        creator: profiles
      }).from(campaignApplications)
        .leftJoin(profiles, eq(campaignApplications.creatorId, profiles.userId))
        .where(eq(campaignApplications.campaignId, campaignId))
        .orderBy(desc(campaignApplications.createdAt));
      
      res.json(applications.map(a => ({
        ...a.application,
        creator: a.creator
      })));
    } catch (error) {
      console.error("Error fetching campaign applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.put("/api/applications/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const applicationId = req.params.id as string;
      const { status } = req.body;
      
      if (!['approved', 'rejected', 'pending'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const [application] = await db.select().from(campaignApplications).where(eq(campaignApplications.id, applicationId));
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, application.campaignId));
      if (!campaign || campaign.brandId !== userId) {
        return res.status(403).json({ message: "You can only update applications for your own campaigns" });
      }
      
      const [updated] = await db.update(campaignApplications)
        .set({ status, updatedAt: new Date() })
        .where(eq(campaignApplications.id, applicationId))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating application status:", error);
      res.status(500).json({ message: "Failed to update application status" });
    }
  });

  app.get("/api/marketplace/campaigns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const [userProfile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      if (!userProfile?.isVerified) {
        return res.status(403).json({ message: "Only verified users can access the Campaign Marketplace" });
      }
      
      const availableCampaigns = await db.select({
        campaign: campaigns,
        brand: profiles
      }).from(campaigns)
        .leftJoin(profiles, eq(campaigns.brandId, profiles.userId))
        .where(eq(campaigns.status, 'active'))
        .orderBy(desc(campaigns.createdAt));
      
      const userApplications = await db.select().from(campaignApplications).where(eq(campaignApplications.creatorId, userId));
      const appliedCampaignIds = new Set(userApplications.map(a => a.campaignId));
      
      res.json(availableCampaigns.map(c => ({
        ...c.campaign,
        brand: c.brand,
        hasApplied: appliedCampaignIds.has(c.campaign.id)
      })));
    } catch (error) {
      console.error("Error fetching marketplace campaigns:", error);
      res.status(500).json({ message: "Failed to fetch marketplace campaigns" });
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

  const containsOffPlatformContact = (text: string): { blocked: boolean; reason?: string } => {
    const patterns = [
      { regex: /whatsapp/i, reason: "WhatsApp mentions are not allowed" },
      { regex: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, reason: "Phone numbers are not allowed" },
      { regex: /\b\d{10,15}\b/g, reason: "Phone numbers are not allowed" },
      { regex: /[\w.+-]+@[\w-]+\.[\w.-]+/gi, reason: "Email addresses are not allowed" },
      { regex: /telegram\.me|t\.me|signal\.org|snapchat|instagram\.com\/direct|facebook\.com\/messages/gi, reason: "External messaging links are not allowed" },
      { regex: /(call|text|dm|message)\s*(me|us)\s*(on|at|via)/gi, reason: "Off-platform contact requests are not allowed" },
      { regex: /my\s*(number|phone|whatsapp|telegram|snap|insta)/gi, reason: "Off-platform contact sharing is not allowed" },
    ];

    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        return { blocked: true, reason: pattern.reason };
      }
    }
    return { blocked: false };
  };

  app.post("/api/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const content = req.body.content || '';
      
      const filterResult = containsOffPlatformContact(content);
      if (filterResult.blocked) {
        return res.status(400).json({ 
          message: "Message blocked", 
          reason: filterResult.reason,
          hint: "Please keep all communication on the platform for security and trust."
        });
      }
      
      const [message] = await db.insert(messages).values({
        senderId: userId,
        receiverId: req.body.receiverId,
        campaignId: req.body.campaignId,
        content: content,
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

  app.get("/api/my/dashboard-stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      
      if (!profile) {
        return res.json({ totalReach: 0, engagementRate: 0, activeCollabs: 0, totalEarnings: 0 });
      }

      const extData = profile.extendedData as any || {};
      const platforms = extData.platforms || {};
      
      let totalReach = 0;
      Object.values(platforms).forEach((p: any) => {
        totalReach += parseInt(p?.followers || '0') || 0;
      });

      const userPayments = await db.select().from(payments).where(eq(payments.toProfileId, userId));
      const totalEarnings = userPayments.reduce((sum, p) => sum + (parseFloat(p.amount || '0') || 0), 0);

      const activeProposals = await db.select().from(proposals)
        .where(and(eq(proposals.creatorId, userId), eq(proposals.status, 'accepted')));
      
      const acceptedApplications = await db.select().from(campaignApplications)
        .where(and(eq(campaignApplications.creatorId, userId), eq(campaignApplications.status, 'accepted')));

      const engagementRate = extData.engagementRate || '0';

      res.json({
        totalReach,
        engagementRate,
        activeCollabs: activeProposals.length + acceptedApplications.length,
        totalEarnings,
        pendingProposals: await db.select().from(proposals)
          .where(and(eq(proposals.creatorId, userId), eq(proposals.status, 'pending'))),
        portfolioCount: (extData.portfolioItems || []).length
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/my/campaigns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const applications = await db.select({
        application: campaignApplications,
        campaign: campaigns
      }).from(campaignApplications)
        .innerJoin(campaigns, eq(campaignApplications.campaignId, campaigns.id))
        .where(eq(campaignApplications.creatorId, userId))
        .orderBy(desc(campaignApplications.createdAt));
      
      res.json(applications.map(a => ({
        ...a.campaign,
        applicationStatus: a.application.status,
        applicationId: a.application.id,
        proposedRate: a.application.proposedRate,
        appliedAt: a.application.createdAt
      })));
    } catch (error) {
      console.error("Error fetching my campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/my/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const allMessages = await db.select().from(messages)
        .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
        .orderBy(desc(messages.createdAt));
      
      const conversationMap = new Map();
      for (const msg of allMessages) {
        const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
        if (!conversationMap.has(partnerId)) {
          const [partner] = await db.select().from(profiles).where(eq(profiles.id, partnerId));
          conversationMap.set(partnerId, {
            partnerId,
            partnerName: partner?.fullName || 'Unknown',
            partnerAvatar: partner?.avatarUrl || '',
            partnerRole: partner?.role || 'creator',
            lastMessage: msg.content,
            lastMessageAt: msg.createdAt,
            unreadCount: msg.receiverId === userId && !msg.read ? 1 : 0
          });
        } else if (msg.receiverId === userId && !msg.read) {
          const conv = conversationMap.get(partnerId);
          conv.unreadCount++;
        }
      }
      
      res.json(Array.from(conversationMap.values()).sort((a, b) => 
        new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      ));
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get("/api/messages/:partnerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const partnerId = req.params.partnerId;
      
      const conversation = await db.select().from(messages)
        .where(or(
          and(eq(messages.senderId, userId), eq(messages.receiverId, partnerId)),
          and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId))
        ))
        .orderBy(messages.createdAt);
      
      await db.update(messages)
        .set({ read: true })
        .where(and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId)));
      
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get("/api/my/earnings-summary", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const userPayments = await db.select().from(payments)
        .where(eq(payments.toProfileId, userId))
        .orderBy(desc(payments.createdAt));
      
      const totalEarned = userPayments.filter(p => p.status === 'released')
        .reduce((sum, p) => sum + (parseFloat(p.amount || '0') || 0), 0);
      const pendingAmount = userPayments.filter(p => p.status === 'pending' || p.status === 'escrow')
        .reduce((sum, p) => sum + (parseFloat(p.amount || '0') || 0), 0);
      
      res.json({
        totalEarned,
        pendingAmount,
        paymentHistory: userPayments,
        monthlyEarnings: calculateMonthlyEarnings(userPayments)
      });
    } catch (error) {
      console.error("Error fetching earnings:", error);
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  app.get("/api/paystack/status", async (_req, res) => {
    res.json({ configured: paystackService.isConfigured() });
  });

  app.post("/api/paystack/initialize", isAuthenticated, async (req: any, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const { amount, currency = 'NGN', metadata, callbackUrl } = req.body;
      const email = req.user.claims.email;

      const result = await paystackService.initializeTransaction(
        email,
        amount,
        currency,
        { ...metadata, userId: req.user.claims.sub },
        callbackUrl
      );

      res.json(result);
    } catch (error: any) {
      console.error("Paystack initialize error:", error);
      res.status(500).json({ message: error.message || "Failed to initialize payment" });
    }
  });

  app.get("/api/paystack/verify/:reference", isAuthenticated, async (req, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const reference = req.params.reference as string;
      const result = await paystackService.verifyTransaction(reference);

      res.json(result);
    } catch (error: any) {
      console.error("Paystack verify error:", error);
      res.status(500).json({ message: error.message || "Failed to verify payment" });
    }
  });

  app.get("/api/paystack/banks", async (req, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const country = (req.query.country as string) || 'nigeria';
      const result = await paystackService.listBanks(country);

      res.json(result);
    } catch (error: any) {
      console.error("Paystack banks error:", error);
      res.status(500).json({ message: error.message || "Failed to fetch banks" });
    }
  });

  app.post("/api/paystack/resolve-account", isAuthenticated, async (req, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const { accountNumber, bankCode } = req.body;
      const result = await paystackService.resolveAccountNumber(accountNumber, bankCode);

      res.json(result);
    } catch (error: any) {
      console.error("Paystack resolve account error:", error);
      res.status(500).json({ message: error.message || "Failed to resolve account" });
    }
  });

  app.post("/api/paystack/transfer-recipient", isAuthenticated, async (req: any, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const { name, accountNumber, bankCode, currency = 'NGN' } = req.body;
      const result = await paystackService.createTransferRecipient(name, accountNumber, bankCode, currency);

      res.json(result);
    } catch (error: any) {
      console.error("Paystack transfer recipient error:", error);
      res.status(500).json({ message: error.message || "Failed to create transfer recipient" });
    }
  });

  app.post("/api/paystack/transfer", isAuthenticated, async (req: any, res) => {
    try {
      if (!paystackService.isConfigured()) {
        return res.status(503).json({ message: "Paystack is not configured" });
      }

      const userId = req.user.claims.sub;
      const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
      
      if (!profile || profile.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can initiate transfers" });
      }

      const { amount, recipientCode, reason, reference } = req.body;
      const result = await paystackService.initiateTransfer(amount, recipientCode, reason, reference);

      res.json(result);
    } catch (error: any) {
      console.error("Paystack transfer error:", error);
      res.status(500).json({ message: error.message || "Failed to initiate transfer" });
    }
  });

  app.get("/api/courses", async (req, res) => {
    try {
      const approvedCourses = await db.select().from(courses)
        .where(and(eq(courses.status, "approved"), eq(courses.isPublished, true)))
        .orderBy(desc(courses.createdAt));
      res.json(approvedCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/my/courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const myCourses = await db.select().from(courses)
        .where(eq(courses.createdById, userId))
        .orderBy(desc(courses.createdAt));
      res.json(myCourses);
    } catch (error) {
      console.error("Error fetching my courses:", error);
      res.status(500).json({ message: "Failed to fetch your courses" });
    }
  });

  app.post("/api/my/courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title, description, image, duration, level, category, lessons } = req.body;
      
      if (!title || !description) {
        return res.status(400).json({ message: "Title and description are required" });
      }

      const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
      const instructorName = profile?.fullName || 'Creator';

      const [course] = await db.insert(courses).values({
        id: crypto.randomUUID(),
        title,
        description,
        image: image || '',
        duration: duration || '',
        level: level || 'Beginner',
        category: category || 'General',
        instructor: instructorName,
        lessons: String(parseInt(lessons) || 1),
        isPublished: false,
        status: 'pending',
        createdById: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();

      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.put("/api/my/courses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = req.params.id;
      
      const [existingCourse] = await db.select().from(courses).where(eq(courses.id, courseId));
      if (!existingCourse) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (existingCourse.createdById !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this course" });
      }

      if (existingCourse.status === 'approved') {
        return res.status(400).json({ message: "Cannot edit an approved course. Contact admin for changes." });
      }

      const { title, description, image, duration, level, category, lessons } = req.body;
      
      const [course] = await db.update(courses)
        .set({
          title: title || existingCourse.title,
          description: description || existingCourse.description,
          image: image !== undefined ? image : existingCourse.image,
          duration: duration || existingCourse.duration,
          level: level || existingCourse.level,
          category: category || existingCourse.category,
          lessons: lessons ? String(parseInt(lessons)) : existingCourse.lessons,
          status: 'pending',
          updatedAt: new Date()
        })
        .where(eq(courses.id, courseId))
        .returning();

      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.delete("/api/my/courses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = req.params.id;
      
      const [existingCourse] = await db.select().from(courses).where(eq(courses.id, courseId));
      if (!existingCourse) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (existingCourse.createdById !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this course" });
      }

      if (existingCourse.status === 'approved') {
        return res.status(400).json({ message: "Cannot delete an approved course. Contact admin." });
      }

      await db.delete(courses).where(eq(courses.id, courseId));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // LMS API Endpoints
  
  // Get course details with lessons
  app.get("/api/courses/:id", async (req, res) => {
    try {
      const courseId = req.params.id;
      const [course] = await db.select().from(courses)
        .where(and(eq(courses.id, courseId), eq(courses.status, "approved"), eq(courses.isPublished, true)));
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const lessons = await db.select().from(courseLessons)
        .where(and(eq(courseLessons.courseId, courseId), eq(courseLessons.isPublished, true)))
        .orderBy(asc(courseLessons.orderIndex));
      
      res.json({ ...course, lessonsList: lessons });
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // Get user's progress for a course
  app.get("/api/courses/:id/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = req.params.id;
      
      const [progress] = await db.select().from(courseProgress)
        .where(and(eq(courseProgress.userId, userId), eq(courseProgress.courseId, courseId)));
      
      const completedLessons = await db.select().from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, true)));
      
      const lessonIds = completedLessons.map(lp => lp.lessonId);
      
      res.json({ 
        courseProgress: progress || null, 
        completedLessons: lessonIds 
      });
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Start/enroll in a course
  app.post("/api/courses/:id/enroll", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = req.params.id;
      
      const [existingProgress] = await db.select().from(courseProgress)
        .where(and(eq(courseProgress.userId, userId), eq(courseProgress.courseId, courseId)));
      
      if (existingProgress) {
        return res.json(existingProgress);
      }
      
      const [newProgress] = await db.insert(courseProgress).values({
        id: crypto.randomUUID(),
        userId,
        courseId,
        completed: false,
        progressPercent: "0",
        lastAccessedAt: new Date(),
        createdAt: new Date()
      }).returning();
      
      res.json(newProgress);
    } catch (error) {
      console.error("Error enrolling in course:", error);
      res.status(500).json({ message: "Failed to enroll in course" });
    }
  });

  // Mark lesson as complete
  app.post("/api/lessons/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lessonId = req.params.id;
      
      const [lesson] = await db.select().from(courseLessons).where(eq(courseLessons.id, lessonId));
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      
      const [existingProgress] = await db.select().from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
      
      if (existingProgress) {
        if (!existingProgress.completed) {
          await db.update(lessonProgress)
            .set({ completed: true, completedAt: new Date() })
            .where(eq(lessonProgress.id, existingProgress.id));
        }
      } else {
        await db.insert(lessonProgress).values({
          id: crypto.randomUUID(),
          userId,
          lessonId,
          completed: true,
          completedAt: new Date(),
          createdAt: new Date()
        });
      }
      
      // Update course progress
      const allLessons = await db.select().from(courseLessons)
        .where(eq(courseLessons.courseId, lesson.courseId));
      const completedCount = await db.select().from(lessonProgress)
        .where(and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.completed, true)
        ));
      
      const courseLessonIds = allLessons.map(l => l.id);
      const completedInCourse = completedCount.filter(cp => courseLessonIds.includes(cp.lessonId)).length;
      const progressPercent = allLessons.length > 0 ? Math.round((completedInCourse / allLessons.length) * 100) : 0;
      
      const [courseProgressRecord] = await db.select().from(courseProgress)
        .where(and(eq(courseProgress.userId, userId), eq(courseProgress.courseId, lesson.courseId)));
      
      if (courseProgressRecord) {
        await db.update(courseProgress)
          .set({ 
            progressPercent: String(progressPercent), 
            lastAccessedAt: new Date(),
            completed: progressPercent === 100,
            completedAt: progressPercent === 100 ? new Date() : null
          })
          .where(eq(courseProgress.id, courseProgressRecord.id));
      }
      
      res.json({ success: true, progressPercent });
    } catch (error) {
      console.error("Error completing lesson:", error);
      res.status(500).json({ message: "Failed to complete lesson" });
    }
  });

  // Get single lesson content
  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const lessonId = req.params.id;
      const [lesson] = await db.select().from(courseLessons).where(eq(courseLessons.id, lessonId));
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // Get all user's enrolled courses with progress
  app.get("/api/my/enrolled-courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const enrollments = await db.select().from(courseProgress)
        .where(eq(courseProgress.userId, userId));
      
      const enrolledCourses = await Promise.all(
        enrollments.map(async (enrollment) => {
          const [course] = await db.select().from(courses)
            .where(eq(courses.id, enrollment.courseId));
          return { ...course, progress: enrollment };
        })
      );
      
      res.json(enrolledCourses.filter(c => c.id));
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
      res.status(500).json({ message: "Failed to fetch enrolled courses" });
    }
  });
}

function calculateMonthlyEarnings(payments: any[]) {
  const months: Record<string, number> = {};
  payments.forEach(p => {
    if (p.status === 'released' && p.completedAt) {
      const monthKey = new Date(p.completedAt).toISOString().slice(0, 7);
      months[monthKey] = (months[monthKey] || 0) + (parseFloat(p.amount || '0') || 0);
    }
  });
  return Object.entries(months).map(([month, amount]) => ({ month, amount })).slice(-6);
}
