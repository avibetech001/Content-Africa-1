import { sql } from "drizzle-orm";
import { pgTable, varchar, text, timestamp, boolean, decimal, jsonb, index } from "drizzle-orm/pg-core";

export * from "./models/auth";

export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  fullName: varchar("full_name").notNull(),
  handle: varchar("handle").unique(),
  role: varchar("role", { enum: ["creator", "brand", "admin"] }).notNull().default("creator"),
  location: varchar("location"),
  email: varchar("email").unique().notNull(),
  languages: varchar("languages"),
  specialization: varchar("specialization"),
  bio: text("bio"),
  onboarded: boolean("onboarded").default(false),
  isVerified: boolean("is_verified").default(false),
  avatarUrl: varchar("avatar_url"),
  extendedData: jsonb("extended_data").default({}),
  accountStatus: varchar("account_status", { enum: ["active", "suspended", "banned"] }).default("active"),
  emailVerified: boolean("email_verified").default(false),
  mobileVerified: boolean("mobile_verified").default(false),
  mobileNumber: varchar("mobile_number"),
  kycStatus: varchar("kyc_status", { enum: ["not_submitted", "pending", "approved", "rejected"] }).default("not_submitted"),
  kycDocuments: jsonb("kyc_documents").default({}),
  kycSubmittedAt: timestamp("kyc_submitted_at"),
  kycReviewedAt: timestamp("kyc_reviewed_at"),
  kycReviewedBy: varchar("kyc_reviewed_by"),
  kycRejectionReason: text("kyc_rejection_reason"),
  suspensionReason: text("suspension_reason"),
  bannedReason: text("banned_reason"),
  lastActiveAt: timestamp("last_active_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandId: varchar("brand_id").references(() => profiles.id),
  title: varchar("title").notNull(),
  description: text("description"),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  platform: varchar("platform"),
  status: varchar("status", { enum: ["draft", "active", "paused", "completed", "cancelled"] }).default("draft"),
  campaignType: varchar("campaign_type", { enum: ["remote", "in-person", "hybrid"] }).default("remote"),
  estimatedReach: varchar("estimated_reach"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  requirements: text("requirements"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const campaignApplications = pgTable("campaign_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").references(() => campaigns.id).notNull(),
  creatorId: varchar("creator_id").references(() => profiles.id).notNull(),
  status: varchar("status", { enum: ["pending", "accepted", "rejected", "completed"] }).default("pending"),
  proposedRate: decimal("proposed_rate", { precision: 10, scale: 2 }),
  pitch: text("pitch"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").references(() => profiles.id).notNull(),
  receiverId: varchar("receiver_id").references(() => profiles.id).notNull(),
  campaignId: varchar("campaign_id").references(() => campaigns.id),
  content: text("content").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_messages_sender").on(table.senderId),
  index("idx_messages_receiver").on(table.receiverId),
]);

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").references(() => campaigns.id).notNull(),
  fromProfileId: varchar("from_profile_id").references(() => profiles.id).notNull(),
  toProfileId: varchar("to_profile_id").references(() => profiles.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  status: varchar("status", { enum: ["pending", "escrow", "released", "refunded", "failed"] }).default("pending"),
  paymentMethod: varchar("payment_method"),
  transactionId: varchar("transaction_id"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").references(() => profiles.id).notNull(),
  campaignId: varchar("campaign_id").references(() => campaigns.id),
  metricType: varchar("metric_type").notNull(),
  metricValue: decimal("metric_value", { precision: 15, scale: 2 }),
  platform: varchar("platform"),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  section: varchar("section").notNull().unique(),
  content: jsonb("content").notNull().default({}),
  updatedBy: varchar("updated_by").references(() => profiles.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const platformSettings = pgTable("platform_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key").notNull().unique(),
  value: jsonb("value").notNull().default({}),
  description: text("description"),
  updatedBy: varchar("updated_by").references(() => profiles.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const moderationQueue = pgTable("moderation_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  targetType: varchar("target_type", { enum: ["profile", "campaign", "message", "content"] }).notNull(),
  targetId: varchar("target_id").notNull(),
  reason: text("reason"),
  status: varchar("status", { enum: ["pending", "approved", "rejected", "flagged"] }).default("pending"),
  reviewedBy: varchar("reviewed_by").references(() => profiles.id),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const proposals = pgTable("proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandId: varchar("brand_id").references(() => profiles.id).notNull(),
  creatorId: varchar("creator_id").references(() => profiles.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  deliverables: text("deliverables"),
  timeline: varchar("timeline"),
  status: varchar("status", { enum: ["pending", "accepted", "rejected", "negotiating", "completed", "cancelled"] }).default("pending"),
  brandNotes: text("brand_notes"),
  creatorResponse: text("creator_response"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_proposals_brand").on(table.brandId),
  index("idx_proposals_creator").on(table.creatorId),
]);

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").references(() => profiles.id).notNull(),
  action: varchar("action").notNull(),
  targetType: varchar("target_type"),
  targetId: varchar("target_id"),
  details: jsonb("details").default({}),
  ipAddress: varchar("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_audit_logs_admin").on(table.adminId),
  index("idx_audit_logs_action").on(table.action),
]);

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  image: varchar("image"),
  duration: varchar("duration"),
  level: varchar("level", { enum: ["Beginner", "Intermediate", "Advanced"] }).default("Beginner"),
  category: varchar("category"),
  instructor: varchar("instructor"),
  lessons: decimal("lessons", { precision: 5, scale: 0 }).default("0"),
  isPublished: boolean("is_published").default(false),
  status: varchar("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
  createdById: varchar("created_by_id"),
  reviewedById: varchar("reviewed_by_id"),
  reviewedAt: timestamp("reviewed_at"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const courseLessons = pgTable("course_lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").references(() => courses.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content"),
  videoUrl: varchar("video_url"),
  duration: varchar("duration"),
  orderIndex: decimal("order_index", { precision: 5, scale: 0 }).default("0"),
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_lessons_course").on(table.courseId),
]);

export const courseProgress = pgTable("course_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => profiles.id).notNull(),
  courseId: varchar("course_id").references(() => courses.id).notNull(),
  lessonId: varchar("lesson_id").references(() => courseLessons.id),
  completed: boolean("completed").default(false),
  progressPercent: decimal("progress_percent", { precision: 5, scale: 2 }).default("0"),
  lastAccessedAt: timestamp("last_accessed_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_progress_user").on(table.userId),
  index("idx_progress_course").on(table.courseId),
]);

export const lessonProgress = pgTable("lesson_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => profiles.id).notNull(),
  lessonId: varchar("lesson_id").references(() => courseLessons.id).notNull(),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_lesson_progress_user").on(table.userId),
  index("idx_lesson_progress_lesson").on(table.lessonId),
]);

export const supportTickets = pgTable("support_tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => profiles.id).notNull(),
  subject: varchar("subject").notNull(),
  description: text("description").notNull(),
  category: varchar("category", { enum: ["general", "payment", "campaign", "technical", "account", "other"] }).default("general"),
  priority: varchar("priority", { enum: ["low", "medium", "high", "urgent"] }).default("medium"),
  status: varchar("status", { enum: ["open", "pending", "answered", "closed"] }).default("open"),
  assignedTo: varchar("assigned_to").references(() => profiles.id),
  attachments: jsonb("attachments").default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  closedAt: timestamp("closed_at"),
}, (table) => [
  index("idx_tickets_user").on(table.userId),
  index("idx_tickets_status").on(table.status),
]);

export const ticketReplies = pgTable("ticket_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticketId: varchar("ticket_id").references(() => supportTickets.id).notNull(),
  userId: varchar("user_id").references(() => profiles.id).notNull(),
  message: text("message").notNull(),
  isAdminReply: boolean("is_admin_reply").default(false),
  attachments: jsonb("attachments").default([]),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_replies_ticket").on(table.ticketId),
]);

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => profiles.id),
  type: varchar("type", { enum: ["system", "campaign", "payment", "message", "announcement"] }).default("system"),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data").default({}),
  read: boolean("read").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_notifications_user").on(table.userId),
  index("idx_notifications_read").on(table.read),
]);

export const notificationTemplates = pgTable("notification_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  subject: varchar("subject").notNull(),
  body: text("body").notNull(),
  type: varchar("type", { enum: ["email", "in_app", "both"] }).default("both"),
  variables: jsonb("variables").default([]),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: varchar("category", { enum: ["general", "payment", "notifications", "security", "maintenance"] }).notNull(),
  key: varchar("key").notNull().unique(),
  value: jsonb("value").notNull().default({}),
  label: varchar("label"),
  description: text("description"),
  isPublic: boolean("is_public").default(false),
  updatedBy: varchar("updated_by").references(() => profiles.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const creatorServices = pgTable("creator_services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").references(() => profiles.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category", { enum: ["content_creation", "social_media", "photography", "video", "writing", "consulting", "other"] }).default("content_creation"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  deliveryTime: varchar("delivery_time"),
  revisions: decimal("revisions", { precision: 3, scale: 0 }).default("1"),
  features: jsonb("features").default([]),
  requirements: text("requirements"),
  images: jsonb("images").default([]),
  status: varchar("status", { enum: ["draft", "active", "paused", "archived"] }).default("draft"),
  totalOrders: decimal("total_orders", { precision: 10, scale: 0 }).default("0"),
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default("0"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: decimal("review_count", { precision: 10, scale: 0 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_services_creator").on(table.creatorId),
  index("idx_services_status").on(table.status),
  index("idx_services_category").on(table.category),
]);

export const serviceOrders = pgTable("service_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").references(() => creatorServices.id).notNull(),
  creatorId: varchar("creator_id").references(() => profiles.id).notNull(),
  brandId: varchar("brand_id").references(() => profiles.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  status: varchar("status", { enum: ["pending", "accepted", "in_progress", "delivered", "revision", "completed", "cancelled", "refunded"] }).default("pending"),
  requirements: text("requirements"),
  deliveryDate: timestamp("delivery_date"),
  deliveredAt: timestamp("delivered_at"),
  completedAt: timestamp("completed_at"),
  cancelledAt: timestamp("cancelled_at"),
  cancellationReason: text("cancellation_reason"),
  paymentId: varchar("payment_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_orders_creator").on(table.creatorId),
  index("idx_orders_brand").on(table.brandId),
  index("idx_orders_status").on(table.status),
]);

export const withdrawals = pgTable("withdrawals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => profiles.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  status: varchar("status", { enum: ["pending", "processing", "completed", "failed", "cancelled"] }).default("pending"),
  paymentMethod: varchar("payment_method", { enum: ["bank_transfer", "paystack", "mobile_money"] }).default("bank_transfer"),
  bankDetails: jsonb("bank_details").default({}),
  transactionReference: varchar("transaction_reference"),
  processedAt: timestamp("processed_at"),
  failureReason: text("failure_reason"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_withdrawals_user").on(table.userId),
  index("idx_withdrawals_status").on(table.status),
]);

import { users } from "./models/auth";

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type SiteContent = typeof siteContent.$inferSelect;
export type PlatformSetting = typeof platformSettings.$inferSelect;
export type ModerationItem = typeof moderationQueue.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Proposal = typeof proposals.$inferSelect;
export type InsertProposal = typeof proposals.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;
export type CourseLesson = typeof courseLessons.$inferSelect;
export type InsertCourseLesson = typeof courseLessons.$inferInsert;
export type CourseProgress = typeof courseProgress.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;
export type TicketReply = typeof ticketReplies.$inferSelect;
export type InsertTicketReply = typeof ticketReplies.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
export type NotificationTemplate = typeof notificationTemplates.$inferSelect;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type CreatorService = typeof creatorServices.$inferSelect;
export type InsertCreatorService = typeof creatorServices.$inferInsert;
export type ServiceOrder = typeof serviceOrders.$inferSelect;
export type InsertServiceOrder = typeof serviceOrders.$inferInsert;
export type Withdrawal = typeof withdrawals.$inferSelect;
export type InsertWithdrawal = typeof withdrawals.$inferInsert;
