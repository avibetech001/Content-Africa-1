import { db } from "./db";
import { courses } from "../shared/schema";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  try {
    const existingCourses = await db.select().from(courses).limit(1);
    
    if (existingCourses.length === 0) {
      console.log("Seeding database with initial course...");
      
      await db.insert(courses).values({
        id: "welcome-course-001",
        title: "Welcome to Content Africa",
        description: "A comprehensive introduction to the Content Africa platform. Learn how to navigate the platform, understand creator-brand partnerships, build your profile, manage campaigns, and maximize your earnings as an African content creator.",
        image: "",
        duration: "2 hours",
        level: "Beginner",
        category: "Platform",
        instructor: "Content Africa Team",
        lessons: "5",
        isPublished: true,
        status: "approved",
        createdById: null,
        reviewedById: null,
        reviewedAt: null,
        rejectionReason: null,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      console.log("Initial course seeded successfully!");
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
