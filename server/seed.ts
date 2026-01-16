import { db } from "./db";
import { courses, courseLessons } from "../shared/schema";
import { eq } from "drizzle-orm";

const WELCOME_COURSE_ID = "welcome-course-001";

const WELCOME_LESSONS = [
  {
    id: "lesson-001",
    courseId: WELCOME_COURSE_ID,
    title: "Getting Started with Content Africa",
    description: "Learn how to set up your account and navigate the platform",
    content: `Welcome to Content Africa! This lesson will guide you through your first steps on the platform.

**What You'll Learn:**
- How to complete your profile setup
- Understanding your dashboard
- Navigating key features

**Setting Up Your Profile**

Your profile is your digital portfolio. It's the first thing brands see when considering you for campaigns. Here's how to make it stand out:

1. **Profile Photo**: Use a high-quality, professional photo that represents your brand
2. **Bio**: Write a compelling bio that highlights your niche and what makes you unique
3. **Social Links**: Connect all your active social media accounts
4. **Portfolio**: Add your best content to showcase your style

**Understanding Your Dashboard**

Your dashboard is your command center. Here you can:
- Track campaign applications and their status
- Monitor your earnings and payment history
- Access messages from brands
- View analytics and performance metrics

**Pro Tips:**
- Keep your profile updated regularly
- Respond to messages within 24 hours
- Complete all verification steps for better visibility`,
    videoUrl: "",
    duration: "15 min",
    orderIndex: "1"
  },
  {
    id: "lesson-002",
    courseId: WELCOME_COURSE_ID,
    title: "Understanding Creator-Brand Partnerships",
    description: "Learn the fundamentals of influencer marketing relationships",
    content: `Successful creator-brand partnerships are built on mutual value and trust. This lesson covers everything you need to know.

**Types of Partnerships**

1. **Sponsored Posts**: One-time content creation for a brand
2. **Brand Ambassadorships**: Long-term relationships with ongoing content
3. **Affiliate Marketing**: Earning commissions on sales you generate
4. **Product Collaborations**: Co-creating products with brands

**What Brands Look For**

- **Engagement Rate**: Quality of interaction matters more than follower count
- **Audience Demographics**: Does your audience match their target market?
- **Content Quality**: Professional, consistent, and on-brand content
- **Authenticity**: Genuine voice and connection with followers
- **Reliability**: Meeting deadlines and deliverables

**Negotiating Rates**

Your rate should consider:
- Your follower count and engagement rate
- The type of content required
- Usage rights and exclusivity
- Timeline and deliverables
- Your production costs

**Building Long-Term Relationships**

- Deliver exceptional work consistently
- Communicate proactively
- Provide performance reports
- Be professional in all interactions`,
    videoUrl: "",
    duration: "20 min",
    orderIndex: "2"
  },
  {
    id: "lesson-003",
    courseId: WELCOME_COURSE_ID,
    title: "Building Your Creator Profile",
    description: "Create a compelling profile that attracts brand partnerships",
    content: `Your profile is your storefront. Let's make it irresistible to brands.

**Essential Profile Elements**

**1. Profile Picture**
- High resolution (at least 400x400 pixels)
- Good lighting and clear visibility
- Professional but authentic
- Consistent with your brand identity

**2. Handle and Username**
- Easy to remember and spell
- Consistent across all platforms
- Reflects your niche or personality

**3. Bio Section**
- Hook: Start with something attention-grabbing
- Niche: Clearly state what type of content you create
- Value: What can brands expect when working with you?
- Call-to-action: Direct brands on how to reach you

**4. Social Media Links**
- Connect all your active platforms
- Keep follower counts updated
- Ensure all links are working

**5. Portfolio**
- Showcase your best 5-10 pieces of content
- Include a variety of content types
- Update regularly with fresh work

**Optimization Tips**

- Use keywords brands might search for
- Highlight any notable brand collaborations
- Include testimonials if available
- Keep information current and accurate`,
    videoUrl: "",
    duration: "25 min",
    orderIndex: "3"
  },
  {
    id: "lesson-004",
    courseId: WELCOME_COURSE_ID,
    title: "Managing Campaigns Successfully",
    description: "Master the art of campaign execution from start to finish",
    content: `Campaign management separates amateur creators from professionals. Master these skills to build a sustainable career.

**The Campaign Lifecycle**

**1. Discovery & Application**
- Browse available campaigns in the Marketplace
- Read requirements carefully before applying
- Craft personalized pitches for each campaign
- Highlight relevant experience and content

**2. Negotiation & Agreement**
- Review all terms and deliverables
- Clarify any ambiguous requirements
- Agree on timeline and payment terms
- Get everything in writing

**3. Content Creation**
- Plan your content strategy
- Create according to brand guidelines
- Request brand review if required
- Make revisions promptly

**4. Submission & Review**
- Submit content before deadline
- Include all required assets
- Be responsive to feedback
- Document all approvals

**5. Publication & Reporting**
- Post at optimal times
- Monitor performance
- Provide analytics reports
- Maintain content as agreed

**Common Mistakes to Avoid**

- Missing deadlines
- Ignoring brand guidelines
- Over-promising and under-delivering
- Poor communication
- Not reading contracts thoroughly`,
    videoUrl: "",
    duration: "30 min",
    orderIndex: "4"
  },
  {
    id: "lesson-005",
    courseId: WELCOME_COURSE_ID,
    title: "Maximizing Your Earnings",
    description: "Strategies to grow your income as a content creator",
    content: `Turn your passion into a sustainable income stream with these proven strategies.

**Understanding Your Value**

**Calculating Your Rate**
Consider these factors:
- Platform and content type
- Production costs and time
- Your engagement rate
- Market rates in your niche
- Exclusivity requirements

**Pricing Formula**
A common starting point: (Followers / 100) × Engagement Rate × Base Rate

**Diversifying Income Streams**

1. **Sponsored Content**: Brand partnerships and campaigns
2. **Affiliate Marketing**: Earn from product recommendations
3. **Digital Products**: Create and sell courses, presets, templates
4. **Consulting**: Coach other creators or brands
5. **Platform Monetization**: YouTube ads, TikTok Creator Fund

**Growing Your Rates Over Time**

- Build a strong portfolio of brand work
- Collect and showcase testimonials
- Increase your follower count and engagement
- Develop niche expertise
- Negotiate multi-campaign deals

**Managing Your Finances**

- Track all income and expenses
- Set aside money for taxes
- Invoice professionally and promptly
- Keep business and personal finances separate
- Invest in your growth (equipment, courses, tools)

**Payment Best Practices**

- Use Content Africa's secure payment system
- Get partial payment upfront for large campaigns
- Keep records of all transactions
- Follow up on overdue payments professionally

Congratulations! You've completed the Content Africa onboarding course. You're now ready to start your journey as a professional content creator!`,
    videoUrl: "",
    duration: "30 min",
    orderIndex: "5"
  }
];

export async function seedDatabase() {
  try {
    const existingCourses = await db.select().from(courses).limit(1);
    
    if (existingCourses.length === 0) {
      console.log("Seeding database with initial course and lessons...");
      
      await db.insert(courses).values({
        id: WELCOME_COURSE_ID,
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

      for (const lesson of WELCOME_LESSONS) {
        await db.insert(courseLessons).values({
          id: lesson.id,
          courseId: lesson.courseId,
          title: lesson.title,
          description: lesson.description,
          content: lesson.content,
          videoUrl: lesson.videoUrl,
          duration: lesson.duration,
          orderIndex: lesson.orderIndex,
          isPublished: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      
      console.log("Initial course and lessons seeded successfully!");
    } else {
      const existingLessons = await db.select().from(courseLessons).limit(1);
      if (existingLessons.length === 0) {
        console.log("Seeding lessons for existing course...");
        
        const [welcomeCourse] = await db.select().from(courses).where(eq(courses.id, WELCOME_COURSE_ID));
        if (welcomeCourse) {
          for (const lesson of WELCOME_LESSONS) {
            await db.insert(courseLessons).values({
              id: lesson.id,
              courseId: lesson.courseId,
              title: lesson.title,
              description: lesson.description,
              content: lesson.content,
              videoUrl: lesson.videoUrl,
              duration: lesson.duration,
              orderIndex: lesson.orderIndex,
              isPublished: true,
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
          console.log("Lessons seeded successfully!");
        }
      }
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
