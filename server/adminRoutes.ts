import type { Express, Request, Response, NextFunction } from "express";
import { db } from "./db";
import { 
  profiles, campaigns, campaignApplications, messages, payments, analytics,
  siteContent, platformSettings, moderationQueue, auditLogs, courses,
  supportTickets, ticketReplies, notifications, notificationTemplates, systemSettings
} from "../shared/schema";
import { eq, desc, sql, count, and, or, ilike, asc, isNull, ne } from "drizzle-orm";

const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if ((req.session as any)?.user?.claims?.sub) {
    (req as any).user = (req.session as any).user;
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

async function isAdmin(req: any, res: Response, next: NextFunction) {
  if (!req.user?.claims?.sub) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  try {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, req.user.claims.sub));
    if (!profile || profile.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Admin access required" });
    }
    (req as any).adminProfile = profile;
    next();
  } catch (error) {
    console.error("Admin check error:", error);
    return res.status(500).json({ message: "Authorization check failed" });
  }
}

async function logAdminAction(adminId: string, action: string, targetType?: string, targetId?: string, details?: any, ipAddress?: string) {
  try {
    await db.insert(auditLogs).values({
      adminId,
      action,
      targetType,
      targetId,
      details: details || {},
      ipAddress,
    });
  } catch (error) {
    console.error("Failed to log admin action:", error);
  }
}

export function registerAdminRoutes(app: Express): void {
  app.get("/api/admin/stats", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [userStats] = await db.select({ 
        total: count(),
        creators: sql<number>`count(*) filter (where role = 'creator')`,
        brands: sql<number>`count(*) filter (where role = 'brand')`,
        admins: sql<number>`count(*) filter (where role = 'admin')`,
        active: sql<number>`count(*) filter (where account_status = 'active' or account_status is null)`,
        suspended: sql<number>`count(*) filter (where account_status = 'suspended')`,
        banned: sql<number>`count(*) filter (where account_status = 'banned')`,
        emailUnverified: sql<number>`count(*) filter (where email_verified = false or email_verified is null)`,
        mobileUnverified: sql<number>`count(*) filter (where mobile_verified = false or mobile_verified is null)`,
        kycPending: sql<number>`count(*) filter (where kyc_status = 'pending')`,
        kycApproved: sql<number>`count(*) filter (where kyc_status = 'approved')`,
        kycRejected: sql<number>`count(*) filter (where kyc_status = 'rejected')`,
      }).from(profiles);

      const [campaignStats] = await db.select({
        total: count(),
        active: sql<number>`count(*) filter (where status = 'active')`,
        draft: sql<number>`count(*) filter (where status = 'draft')`,
        completed: sql<number>`count(*) filter (where status = 'completed')`,
        paused: sql<number>`count(*) filter (where status = 'paused')`,
        cancelled: sql<number>`count(*) filter (where status = 'cancelled')`
      }).from(campaigns);

      const [paymentStats] = await db.select({
        totalAmount: sql<number>`coalesce(sum(amount), 0)`,
        pendingAmount: sql<number>`coalesce(sum(amount) filter (where status = 'pending'), 0)`,
        releasedAmount: sql<number>`coalesce(sum(amount) filter (where status = 'released'), 0)`
      }).from(payments);

      const [moderationStats] = await db.select({
        pending: sql<number>`count(*) filter (where status = 'pending')`,
        total: count()
      }).from(moderationQueue);

      const [ticketStats] = await db.select({
        total: count(),
        open: sql<number>`count(*) filter (where status = 'open')`,
        pending: sql<number>`count(*) filter (where status = 'pending')`,
        answered: sql<number>`count(*) filter (where status = 'answered')`,
        closed: sql<number>`count(*) filter (where status = 'closed')`,
      }).from(supportTickets);

      res.json({
        users: userStats,
        campaigns: campaignStats,
        payments: paymentStats,
        moderation: moderationStats,
        tickets: ticketStats
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { role, search, limit = 50, offset = 0 } = req.query;
      
      const whereCondition = role && role !== 'all' ? eq(profiles.role, role) : undefined;
      
      const allUsers = await db.select().from(profiles)
        .where(whereCondition as any)
        .orderBy(desc(profiles.createdAt))
        .limit(Number(limit))
        .offset(Number(offset));
      
      let filteredUsers = allUsers;
      if (search) {
        const searchLower = search.toLowerCase();
        filteredUsers = allUsers.filter((u: any) => 
          u.fullName?.toLowerCase().includes(searchLower) || 
          u.email?.toLowerCase().includes(searchLower) ||
          u.handle?.toLowerCase().includes(searchLower)
        );
      }
      
      res.json(filteredUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/users/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [user] = await db.select().from(profiles).where(eq(profiles.id, req.params.id));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put("/api/admin/users/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { role, onboarded, ...rest } = req.body;
      const updateData: any = { ...rest, updatedAt: new Date() };
      
      if (role) updateData.role = role;
      if (typeof onboarded === 'boolean') updateData.onboarded = onboarded;
      
      const [user] = await db.update(profiles)
        .set(updateData)
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "UPDATE_USER", "profile", req.params.id, { changes: Object.keys(updateData) });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.delete("/api/admin/users/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await db.delete(profiles).where(eq(profiles.id, req.params.id));
      await logAdminAction(req.adminProfile.id, "DELETE_USER", "profile", req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  app.get("/api/admin/campaigns", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status, limit = 50, offset = 0 } = req.query;
      
      const whereCondition = status && status !== 'all' ? eq(campaigns.status, status) : undefined;
      
      const allCampaigns = await db.select().from(campaigns)
        .where(whereCondition as any)
        .orderBy(desc(campaigns.createdAt))
        .limit(Number(limit))
        .offset(Number(offset));
        
      res.json(allCampaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.put("/api/admin/campaigns/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [campaign] = await db.update(campaigns)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(campaigns.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "UPDATE_CAMPAIGN", "campaign", req.params.id, { status: req.body.status });
      
      res.json(campaign);
    } catch (error) {
      console.error("Error updating campaign:", error);
      res.status(500).json({ message: "Failed to update campaign" });
    }
  });

  app.delete("/api/admin/campaigns/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await db.delete(campaigns).where(eq(campaigns.id, req.params.id));
      await logAdminAction(req.adminProfile.id, "DELETE_CAMPAIGN", "campaign", req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting campaign:", error);
      res.status(500).json({ message: "Failed to delete campaign" });
    }
  });

  app.get("/api/admin/site-content", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const content = await db.select().from(siteContent);
      res.json(content);
    } catch (error) {
      console.error("Error fetching site content:", error);
      res.status(500).json({ message: "Failed to fetch site content" });
    }
  });

  app.put("/api/admin/site-content/:section", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [existing] = await db.select().from(siteContent).where(eq(siteContent.section, req.params.section));
      
      let result;
      if (existing) {
        [result] = await db.update(siteContent)
          .set({ content: req.body.content, updatedBy: req.adminProfile.id, updatedAt: new Date() })
          .where(eq(siteContent.section, req.params.section))
          .returning();
      } else {
        [result] = await db.insert(siteContent).values({
          section: req.params.section,
          content: req.body.content,
          updatedBy: req.adminProfile.id
        }).returning();
      }
      
      await logAdminAction(req.adminProfile.id, "UPDATE_SITE_CONTENT", "site_content", req.params.section);
      
      res.json(result);
    } catch (error) {
      console.error("Error updating site content:", error);
      res.status(500).json({ message: "Failed to update site content" });
    }
  });

  app.get("/api/admin/settings", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const settings = await db.select().from(platformSettings);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put("/api/admin/settings/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [existing] = await db.select().from(platformSettings).where(eq(platformSettings.key, req.params.key));
      
      let result;
      if (existing) {
        [result] = await db.update(platformSettings)
          .set({ value: req.body.value, description: req.body.description, updatedBy: req.adminProfile.id, updatedAt: new Date() })
          .where(eq(platformSettings.key, req.params.key))
          .returning();
      } else {
        [result] = await db.insert(platformSettings).values({
          key: req.params.key,
          value: req.body.value,
          description: req.body.description,
          updatedBy: req.adminProfile.id
        }).returning();
      }
      
      await logAdminAction(req.adminProfile.id, "UPDATE_SETTING", "setting", req.params.key);
      
      res.json(result);
    } catch (error) {
      console.error("Error updating setting:", error);
      res.status(500).json({ message: "Failed to update setting" });
    }
  });

  app.get("/api/admin/moderation", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status = 'pending' } = req.query;
      
      const whereCondition = status !== 'all' ? eq(moderationQueue.status, status) : undefined;
      
      const items = await db.select().from(moderationQueue)
        .where(whereCondition as any)
        .orderBy(desc(moderationQueue.createdAt));
        
      res.json(items);
    } catch (error) {
      console.error("Error fetching moderation queue:", error);
      res.status(500).json({ message: "Failed to fetch moderation queue" });
    }
  });

  app.put("/api/admin/moderation/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [item] = await db.update(moderationQueue)
        .set({ 
          status: req.body.status, 
          reviewedBy: req.adminProfile.id, 
          reviewNotes: req.body.reviewNotes,
          reviewedAt: new Date() 
        })
        .where(eq(moderationQueue.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "MODERATE", "moderation", req.params.id, { status: req.body.status });
      
      res.json(item);
    } catch (error) {
      console.error("Error updating moderation item:", error);
      res.status(500).json({ message: "Failed to update moderation item" });
    }
  });

  app.post("/api/admin/moderation", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [item] = await db.insert(moderationQueue).values({
        targetType: req.body.targetType,
        targetId: req.body.targetId,
        reason: req.body.reason,
        status: 'pending'
      }).returning();
      
      await logAdminAction(req.adminProfile.id, "FLAG_CONTENT", req.body.targetType, req.body.targetId, { reason: req.body.reason });
      
      res.json(item);
    } catch (error) {
      console.error("Error creating moderation item:", error);
      res.status(500).json({ message: "Failed to create moderation item" });
    }
  });

  app.get("/api/admin/audit-logs", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { limit = 100, offset = 0 } = req.query;
      const logs = await db.select().from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(Number(limit))
        .offset(Number(offset));
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  app.post("/api/admin/users/:id/verify", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      if (!req.params.id) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const [existing] = await db.select().from(profiles).where(eq(profiles.id, req.params.id));
      if (!existing) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const [user] = await db.update(profiles)
        .set({ isVerified: true, updatedAt: new Date() })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "VERIFY_USER", "profile", req.params.id, { verified: true });
      
      res.json(user);
    } catch (error) {
      console.error("Error verifying user:", error);
      res.status(500).json({ message: "Failed to verify user" });
    }
  });

  app.post("/api/admin/users/:id/unverify", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      if (!req.params.id) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const [existing] = await db.select().from(profiles).where(eq(profiles.id, req.params.id));
      if (!existing) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const [user] = await db.update(profiles)
        .set({ isVerified: false, updatedAt: new Date() })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "UNVERIFY_USER", "profile", req.params.id, { verified: false });
      
      res.json(user);
    } catch (error) {
      console.error("Error unverifying user:", error);
      res.status(500).json({ message: "Failed to unverify user" });
    }
  });

  app.get("/api/admin/analytics/overview", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [newUsers] = await db.select({ 
        count: count() 
      }).from(profiles).where(sql`created_at > ${thirtyDaysAgo}`);

      const [newCampaigns] = await db.select({ 
        count: count() 
      }).from(campaigns).where(sql`created_at > ${thirtyDaysAgo}`);

      const recentPayments = await db.select({
        totalAmount: sql<number>`coalesce(sum(amount), 0)`
      }).from(payments).where(sql`created_at > ${thirtyDaysAgo}`);

      res.json({
        newUsersLast30Days: newUsers?.count || 0,
        newCampaignsLast30Days: newCampaigns?.count || 0,
        revenueLast30Days: recentPayments[0]?.totalAmount || 0
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/admin/payments", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status, limit = 50, offset = 0 } = req.query;
      
      const allPayments = await db.select().from(payments)
        .orderBy(desc(payments.createdAt))
        .limit(Number(limit))
        .offset(Number(offset));
      
      let filteredPayments = allPayments;
      if (status && status !== 'all') {
        filteredPayments = allPayments.filter((p: any) => p.status === status);
      }
      
      res.json(filteredPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.put("/api/admin/payments/:id/release", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [payment] = await db.update(payments)
        .set({ status: 'released', completedAt: new Date() })
        .where(eq(payments.id, req.params.id))
        .returning();
      
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "RELEASE_PAYMENT", "payment", req.params.id, { amount: payment.amount });
      
      res.json(payment);
    } catch (error) {
      console.error("Error releasing payment:", error);
      res.status(500).json({ message: "Failed to release payment" });
    }
  });

  app.get("/api/admin/courses", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const allCourses = await db.select().from(courses).orderBy(desc(courses.createdAt));
      res.json(allCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post("/api/admin/courses", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { title, description, image, duration, level, category, instructor, lessons, isPublished } = req.body;
      
      const [course] = await db.insert(courses).values({
        title,
        description,
        image,
        duration,
        level: level || "Beginner",
        category,
        instructor,
        lessons: lessons?.toString() || "0",
        isPublished: isPublished || false,
      }).returning();
      
      await logAdminAction(req.adminProfile.id, "CREATE_COURSE", "course", course.id, { title });
      
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.put("/api/admin/courses/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { title, description, image, duration, level, category, instructor, lessons, isPublished } = req.body;
      
      const [course] = await db.update(courses)
        .set({
          title,
          description,
          image,
          duration,
          level,
          category,
          instructor,
          lessons: lessons?.toString(),
          isPublished,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, req.params.id))
        .returning();
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "UPDATE_COURSE", "course", req.params.id, { title });
      
      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.delete("/api/admin/courses/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [course] = await db.delete(courses)
        .where(eq(courses.id, req.params.id))
        .returning();
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "DELETE_COURSE", "course", req.params.id, { title: course.title });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  app.post("/api/admin/courses/:id/approve", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [course] = await db.update(courses)
        .set({
          status: "approved",
          isPublished: true,
          reviewedById: req.adminProfile.id,
          reviewedAt: new Date(),
          rejectionReason: null,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, req.params.id))
        .returning();
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "APPROVE_COURSE", "course", req.params.id, { title: course.title });
      
      res.json(course);
    } catch (error) {
      console.error("Error approving course:", error);
      res.status(500).json({ message: "Failed to approve course" });
    }
  });

  app.post("/api/admin/courses/:id/reject", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { reason } = req.body;
      
      const [course] = await db.update(courses)
        .set({
          status: "rejected",
          reviewedById: req.adminProfile.id,
          reviewedAt: new Date(),
          rejectionReason: reason || "No reason provided",
          updatedAt: new Date(),
        })
        .where(eq(courses.id, req.params.id))
        .returning();
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "REJECT_COURSE", "course", req.params.id, { title: course.title, reason });
      
      res.json(course);
    } catch (error) {
      console.error("Error rejecting course:", error);
      res.status(500).json({ message: "Failed to reject course" });
    }
  });

  app.get("/api/admin/courses/pending", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const pendingCourses = await db.select().from(courses)
        .where(eq(courses.status, "pending"))
        .orderBy(desc(courses.createdAt));
      res.json(pendingCourses);
    } catch (error) {
      console.error("Error fetching pending courses:", error);
      res.status(500).json({ message: "Failed to fetch pending courses" });
    }
  });

  // ========== USER STATUS MANAGEMENT ==========
  
  app.post("/api/admin/users/:id/suspend", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { reason } = req.body;
      const [user] = await db.update(profiles)
        .set({ 
          accountStatus: "suspended", 
          suspensionReason: reason || "No reason provided",
          updatedAt: new Date() 
        })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "SUSPEND_USER", "user", req.params.id, { reason });
      res.json(user);
    } catch (error) {
      console.error("Error suspending user:", error);
      res.status(500).json({ message: "Failed to suspend user" });
    }
  });

  app.post("/api/admin/users/:id/ban", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { reason } = req.body;
      const [user] = await db.update(profiles)
        .set({ 
          accountStatus: "banned", 
          bannedReason: reason || "No reason provided",
          updatedAt: new Date() 
        })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "BAN_USER", "user", req.params.id, { reason });
      res.json(user);
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });

  app.post("/api/admin/users/:id/activate", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [user] = await db.update(profiles)
        .set({ 
          accountStatus: "active", 
          suspensionReason: null,
          bannedReason: null,
          updatedAt: new Date() 
        })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "ACTIVATE_USER", "user", req.params.id);
      res.json(user);
    } catch (error) {
      console.error("Error activating user:", error);
      res.status(500).json({ message: "Failed to activate user" });
    }
  });

  app.get("/api/admin/users/by-status/:status", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const status = req.params.status;
      let users;
      
      if (status === 'all') {
        users = await db.select().from(profiles).orderBy(desc(profiles.createdAt));
      } else if (status === 'email-unverified') {
        users = await db.select().from(profiles)
          .where(eq(profiles.emailVerified, false))
          .orderBy(desc(profiles.createdAt));
      } else if (status === 'mobile-unverified') {
        users = await db.select().from(profiles)
          .where(eq(profiles.mobileVerified, false))
          .orderBy(desc(profiles.createdAt));
      } else {
        users = await db.select().from(profiles)
          .where(eq(profiles.accountStatus, status as any))
          .orderBy(desc(profiles.createdAt));
      }
      
      res.json(users);
    } catch (error) {
      console.error("Error fetching users by status:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // ========== KYC MANAGEMENT ==========
  
  app.get("/api/admin/kyc/pending", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const pendingKyc = await db.select().from(profiles)
        .where(eq(profiles.kycStatus, "pending"))
        .orderBy(asc(profiles.kycSubmittedAt));
      res.json(pendingKyc);
    } catch (error) {
      console.error("Error fetching pending KYC:", error);
      res.status(500).json({ message: "Failed to fetch pending KYC" });
    }
  });

  app.get("/api/admin/kyc/by-status/:status", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const status = req.params.status;
      const users = await db.select().from(profiles)
        .where(eq(profiles.kycStatus, status as any))
        .orderBy(desc(profiles.createdAt));
      res.json(users);
    } catch (error) {
      console.error("Error fetching KYC by status:", error);
      res.status(500).json({ message: "Failed to fetch KYC requests" });
    }
  });

  app.post("/api/admin/kyc/:id/approve", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [user] = await db.update(profiles)
        .set({ 
          kycStatus: "approved",
          kycReviewedAt: new Date(),
          kycReviewedBy: req.adminProfile.id,
          kycRejectionReason: null,
          isVerified: true,
          updatedAt: new Date()
        })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "APPROVE_KYC", "user", req.params.id);
      res.json(user);
    } catch (error) {
      console.error("Error approving KYC:", error);
      res.status(500).json({ message: "Failed to approve KYC" });
    }
  });

  app.post("/api/admin/kyc/:id/reject", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { reason } = req.body;
      const [user] = await db.update(profiles)
        .set({ 
          kycStatus: "rejected",
          kycReviewedAt: new Date(),
          kycReviewedBy: req.adminProfile.id,
          kycRejectionReason: reason || "Documents not acceptable",
          updatedAt: new Date()
        })
        .where(eq(profiles.id, req.params.id))
        .returning();
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "REJECT_KYC", "user", req.params.id, { reason });
      res.json(user);
    } catch (error) {
      console.error("Error rejecting KYC:", error);
      res.status(500).json({ message: "Failed to reject KYC" });
    }
  });

  // ========== CAMPAIGN STATUS MANAGEMENT ==========
  
  app.get("/api/admin/campaigns/by-status/:status", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const status = req.params.status;
      let campaignList;
      
      if (status === 'all') {
        campaignList = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
      } else {
        campaignList = await db.select().from(campaigns)
          .where(eq(campaigns.status, status as any))
          .orderBy(desc(campaigns.createdAt));
      }
      
      res.json(campaignList);
    } catch (error) {
      console.error("Error fetching campaigns by status:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.post("/api/admin/campaigns/:id/status", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status } = req.body;
      const [campaign] = await db.update(campaigns)
        .set({ status, updatedAt: new Date() })
        .where(eq(campaigns.id, req.params.id))
        .returning();
      
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      await logAdminAction(req.adminProfile.id, "UPDATE_CAMPAIGN_STATUS", "campaign", req.params.id, { status });
      res.json(campaign);
    } catch (error) {
      console.error("Error updating campaign status:", error);
      res.status(500).json({ message: "Failed to update campaign status" });
    }
  });

  // ========== SUPPORT TICKETS ==========
  
  app.get("/api/admin/tickets", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status, priority } = req.query;
      let tickets;
      
      if (status && status !== 'all') {
        tickets = await db.select().from(supportTickets)
          .where(eq(supportTickets.status, status as any))
          .orderBy(desc(supportTickets.createdAt));
      } else {
        tickets = await db.select().from(supportTickets)
          .orderBy(desc(supportTickets.createdAt));
      }
      
      const ticketsWithUser = await Promise.all(tickets.map(async (ticket) => {
        const [user] = await db.select().from(profiles).where(eq(profiles.id, ticket.userId));
        return { ...ticket, user };
      }));
      
      res.json(ticketsWithUser);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.get("/api/admin/tickets/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      const [user] = await db.select().from(profiles).where(eq(profiles.id, ticket.userId));
      const replies = await db.select().from(ticketReplies)
        .where(eq(ticketReplies.ticketId, req.params.id))
        .orderBy(asc(ticketReplies.createdAt));
      
      const repliesWithUser = await Promise.all(replies.map(async (reply) => {
        const [replyUser] = await db.select().from(profiles).where(eq(profiles.id, reply.userId));
        return { ...reply, user: replyUser };
      }));
      
      res.json({ ...ticket, user, replies: repliesWithUser });
    } catch (error) {
      console.error("Error fetching ticket:", error);
      res.status(500).json({ message: "Failed to fetch ticket" });
    }
  });

  app.post("/api/admin/tickets/:id/reply", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { message } = req.body;
      
      const [reply] = await db.insert(ticketReplies).values({
        ticketId: req.params.id,
        userId: req.adminProfile.id,
        message,
        isAdminReply: true,
      }).returning();
      
      await db.update(supportTickets)
        .set({ status: "answered", updatedAt: new Date() })
        .where(eq(supportTickets.id, req.params.id));
      
      await logAdminAction(req.adminProfile.id, "REPLY_TICKET", "ticket", req.params.id);
      res.json(reply);
    } catch (error) {
      console.error("Error replying to ticket:", error);
      res.status(500).json({ message: "Failed to reply to ticket" });
    }
  });

  app.post("/api/admin/tickets/:id/status", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status } = req.body;
      const updateData: any = { status, updatedAt: new Date() };
      if (status === 'closed') {
        updateData.closedAt = new Date();
      }
      
      const [ticket] = await db.update(supportTickets)
        .set(updateData)
        .where(eq(supportTickets.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "UPDATE_TICKET_STATUS", "ticket", req.params.id, { status });
      res.json(ticket);
    } catch (error) {
      console.error("Error updating ticket status:", error);
      res.status(500).json({ message: "Failed to update ticket status" });
    }
  });

  app.post("/api/admin/tickets/:id/assign", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { assignedTo } = req.body;
      const [ticket] = await db.update(supportTickets)
        .set({ assignedTo, updatedAt: new Date() })
        .where(eq(supportTickets.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "ASSIGN_TICKET", "ticket", req.params.id, { assignedTo });
      res.json(ticket);
    } catch (error) {
      console.error("Error assigning ticket:", error);
      res.status(500).json({ message: "Failed to assign ticket" });
    }
  });

  app.get("/api/admin/tickets/stats", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [stats] = await db.select({
        total: count(),
        open: sql<number>`count(*) filter (where status = 'open')`,
        pending: sql<number>`count(*) filter (where status = 'pending')`,
        answered: sql<number>`count(*) filter (where status = 'answered')`,
        closed: sql<number>`count(*) filter (where status = 'closed')`,
      }).from(supportTickets);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching ticket stats:", error);
      res.status(500).json({ message: "Failed to fetch ticket stats" });
    }
  });

  // ========== NOTIFICATIONS ==========
  
  app.get("/api/admin/notifications/templates", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const templates = await db.select().from(notificationTemplates).orderBy(asc(notificationTemplates.name));
      res.json(templates);
    } catch (error) {
      console.error("Error fetching notification templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.post("/api/admin/notifications/templates", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { name, subject, body, type, variables } = req.body;
      const [template] = await db.insert(notificationTemplates).values({
        name,
        subject,
        body,
        type: type || "both",
        variables: variables || [],
      }).returning();
      
      await logAdminAction(req.adminProfile.id, "CREATE_NOTIFICATION_TEMPLATE", "template", template.id);
      res.json(template);
    } catch (error) {
      console.error("Error creating notification template:", error);
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  app.put("/api/admin/notifications/templates/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { name, subject, body, type, variables, isActive } = req.body;
      const [template] = await db.update(notificationTemplates)
        .set({ name, subject, body, type, variables, isActive, updatedAt: new Date() })
        .where(eq(notificationTemplates.id, req.params.id))
        .returning();
      
      await logAdminAction(req.adminProfile.id, "UPDATE_NOTIFICATION_TEMPLATE", "template", req.params.id);
      res.json(template);
    } catch (error) {
      console.error("Error updating notification template:", error);
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  app.post("/api/admin/notifications/send-bulk", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { title, message, type, recipientFilter, recipientRole } = req.body;
      
      let recipients;
      if (recipientFilter === 'all') {
        recipients = await db.select().from(profiles).where(ne(profiles.role, 'admin'));
      } else if (recipientRole) {
        recipients = await db.select().from(profiles).where(eq(profiles.role, recipientRole));
      } else {
        recipients = await db.select().from(profiles);
      }
      
      const notificationPromises = recipients.map(async (recipient) => {
        return db.insert(notifications).values({
          userId: recipient.id,
          type: type || "announcement",
          title,
          message,
          data: { sentBy: req.adminProfile.id, bulk: true },
        });
      });
      
      await Promise.all(notificationPromises);
      
      await logAdminAction(req.adminProfile.id, "SEND_BULK_NOTIFICATION", "notification", null, { 
        recipientCount: recipients.length, title, recipientFilter 
      });
      
      res.json({ success: true, recipientCount: recipients.length });
    } catch (error) {
      console.error("Error sending bulk notification:", error);
      res.status(500).json({ message: "Failed to send notifications" });
    }
  });

  app.get("/api/admin/notifications/history", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const history = await db.select().from(notifications)
        .orderBy(desc(notifications.createdAt))
        .limit(100);
      res.json(history);
    } catch (error) {
      console.error("Error fetching notification history:", error);
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  // ========== SYSTEM SETTINGS ==========
  
  app.get("/api/admin/system-settings", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const settings = await db.select().from(systemSettings).orderBy(asc(systemSettings.category));
      res.json(settings);
    } catch (error) {
      console.error("Error fetching system settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.get("/api/admin/system-settings/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.key, req.params.key));
      res.json(setting || null);
    } catch (error) {
      console.error("Error fetching system setting:", error);
      res.status(500).json({ message: "Failed to fetch setting" });
    }
  });

  app.put("/api/admin/system-settings/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { value, label, description, category, isPublic } = req.body;
      
      const [existing] = await db.select().from(systemSettings).where(eq(systemSettings.key, req.params.key));
      
      if (existing) {
        const [setting] = await db.update(systemSettings)
          .set({ value, label, description, category, isPublic, updatedBy: req.adminProfile.id, updatedAt: new Date() })
          .where(eq(systemSettings.key, req.params.key))
          .returning();
        await logAdminAction(req.adminProfile.id, "UPDATE_SYSTEM_SETTING", "setting", req.params.key, { value });
        res.json(setting);
      } else {
        const [setting] = await db.insert(systemSettings).values({
          key: req.params.key,
          value,
          label,
          description,
          category: category || "general",
          isPublic: isPublic || false,
          updatedBy: req.adminProfile.id,
        }).returning();
        await logAdminAction(req.adminProfile.id, "CREATE_SYSTEM_SETTING", "setting", req.params.key, { value });
        res.json(setting);
      }
    } catch (error) {
      console.error("Error updating system setting:", error);
      res.status(500).json({ message: "Failed to update setting" });
    }
  });

  app.delete("/api/admin/system-settings/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await db.delete(systemSettings).where(eq(systemSettings.key, req.params.key));
      await logAdminAction(req.adminProfile.id, "DELETE_SYSTEM_SETTING", "setting", req.params.key);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting system setting:", error);
      res.status(500).json({ message: "Failed to delete setting" });
    }
  });

  // ========== REPORTS & ANALYTICS ==========
  
  app.get("/api/admin/reports/creators", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const creators = await db.select().from(profiles).where(eq(profiles.role, "creator"));
      
      const creatorReports = await Promise.all(creators.map(async (creator) => {
        const creatorPayments = await db.select().from(payments).where(eq(payments.toProfileId, creator.id));
        const creatorCampaigns = await db.select().from(campaignApplications).where(eq(campaignApplications.creatorId, creator.id));
        
        const totalEarnings = creatorPayments
          .filter(p => p.status === 'released')
          .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
        
        const completedCampaigns = creatorCampaigns.filter(c => c.status === 'completed').length;
        
        return {
          ...creator,
          totalEarnings,
          totalCampaigns: creatorCampaigns.length,
          completedCampaigns,
          pendingCampaigns: creatorCampaigns.filter(c => c.status === 'pending').length,
        };
      }));
      
      res.json(creatorReports);
    } catch (error) {
      console.error("Error fetching creator reports:", error);
      res.status(500).json({ message: "Failed to fetch creator reports" });
    }
  });

  app.get("/api/admin/reports/brands", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const brands = await db.select().from(profiles).where(eq(profiles.role, "brand"));
      
      const brandReports = await Promise.all(brands.map(async (brand) => {
        const brandCampaigns = await db.select().from(campaigns).where(eq(campaigns.brandId, brand.id));
        const brandPayments = await db.select().from(payments).where(eq(payments.fromProfileId, brand.id));
        
        const totalSpent = brandPayments
          .filter(p => p.status === 'released')
          .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
        
        return {
          ...brand,
          totalSpent,
          totalCampaigns: brandCampaigns.length,
          activeCampaigns: brandCampaigns.filter(c => c.status === 'active').length,
          completedCampaigns: brandCampaigns.filter(c => c.status === 'completed').length,
        };
      }));
      
      res.json(brandReports);
    } catch (error) {
      console.error("Error fetching brand reports:", error);
      res.status(500).json({ message: "Failed to fetch brand reports" });
    }
  });

  app.get("/api/admin/reports/platform", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const [userStats] = await db.select({
        totalUsers: count(),
        creators: sql<number>`count(*) filter (where role = 'creator')`,
        brands: sql<number>`count(*) filter (where role = 'brand')`,
        activeUsers: sql<number>`count(*) filter (where account_status = 'active')`,
        verifiedUsers: sql<number>`count(*) filter (where is_verified = true)`,
        kycApproved: sql<number>`count(*) filter (where kyc_status = 'approved')`,
        kycPending: sql<number>`count(*) filter (where kyc_status = 'pending')`,
      }).from(profiles);

      const [campaignStats] = await db.select({
        totalCampaigns: count(),
        activeCampaigns: sql<number>`count(*) filter (where status = 'active')`,
        completedCampaigns: sql<number>`count(*) filter (where status = 'completed')`,
        totalBudget: sql<number>`coalesce(sum(budget), 0)`,
      }).from(campaigns);

      const [paymentStats] = await db.select({
        totalTransactions: count(),
        totalVolume: sql<number>`coalesce(sum(amount), 0)`,
        completedPayments: sql<number>`coalesce(sum(amount) filter (where status = 'released'), 0)`,
        pendingPayments: sql<number>`coalesce(sum(amount) filter (where status = 'pending'), 0)`,
      }).from(payments);

      const [ticketStats] = await db.select({
        totalTickets: count(),
        openTickets: sql<number>`count(*) filter (where status = 'open')`,
        resolvedTickets: sql<number>`count(*) filter (where status = 'closed')`,
      }).from(supportTickets);

      const recentSignups = await db.select().from(profiles)
        .orderBy(desc(profiles.createdAt))
        .limit(10);

      res.json({
        users: userStats,
        campaigns: campaignStats,
        payments: paymentStats,
        tickets: ticketStats,
        recentSignups,
      });
    } catch (error) {
      console.error("Error fetching platform reports:", error);
      res.status(500).json({ message: "Failed to fetch platform reports" });
    }
  });

  app.get("/api/admin/reports/revenue", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt));
      
      const monthlyRevenue: Record<string, number> = {};
      allPayments.forEach(p => {
        if (p.status === 'released' && p.completedAt) {
          const monthKey = new Date(p.completedAt).toISOString().slice(0, 7);
          monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + parseFloat(p.amount || '0');
        }
      });
      
      const revenueData = Object.entries(monthlyRevenue)
        .map(([month, amount]) => ({ month, amount }))
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-12);
      
      const totalRevenue = allPayments
        .filter(p => p.status === 'released')
        .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
      
      res.json({ monthlyRevenue: revenueData, totalRevenue });
    } catch (error) {
      console.error("Error fetching revenue report:", error);
      res.status(500).json({ message: "Failed to fetch revenue report" });
    }
  });
}
