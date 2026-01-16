import type { Express, Request, Response, NextFunction } from "express";
import { db } from "./db";
import { 
  profiles, campaigns, campaignApplications, messages, payments, analytics,
  siteContent, platformSettings, moderationQueue, auditLogs, courses 
} from "../shared/schema";
import { eq, desc, sql, count, and, or, ilike } from "drizzle-orm";
import { isAuthenticated } from "./replit_integrations/auth";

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
        admins: sql<number>`count(*) filter (where role = 'admin')`
      }).from(profiles);

      const [campaignStats] = await db.select({
        total: count(),
        active: sql<number>`count(*) filter (where status = 'active')`,
        draft: sql<number>`count(*) filter (where status = 'draft')`,
        completed: sql<number>`count(*) filter (where status = 'completed')`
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

      res.json({
        users: userStats,
        campaigns: campaignStats,
        payments: paymentStats,
        moderation: moderationStats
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
}
