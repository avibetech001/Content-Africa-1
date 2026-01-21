# Content Africa - Influencer Marketing Platform

## Overview

Content Africa is an influencer marketing platform designed to bridge the gap between African content creators and brands seeking sponsored campaigns. Its primary purpose is to facilitate discovery, collaboration, and transaction management in the influencer marketing space across Africa. The platform aims to empower brands with AI-driven creator matching and comprehensive campaign management tools, while providing creators with robust profile management, campaign tracking, and streamlined payment processing. The business vision is to become the leading platform for influencer marketing in Africa, fostering economic opportunities for creators and enhancing brand visibility across the continent.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
The frontend is built with React 19 and TypeScript, using Vite for bundling. Styling is handled by Tailwind CSS, incorporating a custom design system with both dark and light modes. Global state management relies on the React Context API, while TanStack React Query manages server state. The UI features a custom component library emphasizing a glass-morphism design. Navigation is managed through React state, supporting views for landing, authentication, discovery, dashboards (creator, brand, admin), profile management, and onboarding.

### Backend
The backend utilizes Node.js with Express 5, written in TypeScript. It provides RESTful APIs under the `/api` prefix. The development setup runs a concurrent server for the API and a Vite dev server for the frontend, with proxy configurations.

### Database
Drizzle ORM with a PostgreSQL dialect is used, targeting Neon Serverless PostgreSQL for production and Supabase for fallback/local development. The schema, defined in `shared/schema.ts`, supports multi-role users (creator, brand, admin) and stores flexible creator profile data within JSON fields.

### Authentication
Email+password authentication with bcrypt hashing (cost factor 12) for secure password storage. Google OAuth integration using google-auth-library for proper JWT signature verification with redirect-based flow (not popup) for improved reliability. Accounts are auto-activated on signup with immediate login access. Welcome email sent to new users. Session data stored in PostgreSQL using `connect-pg-simple`. API routes protected using `isAuthenticated` middleware. Registration restricted to 8 African countries.

### AI Integration
Google Gemini API (`gemini-3-flash-preview`) is integrated for AI-powered features such as campaign idea generation and creator matching, returning structured JSON responses.

### Payment Systems
Paystack is integrated for processing African payments (NGN, GHS, ZAR, USD), handling transaction initialization, verification, and transfers, including bank account resolution for creator payouts.

## External Dependencies

### APIs and Services
- **Google Gemini API**: For AI content generation and creator matching.
- **Google OAuth**: OAuth 2.0 authentication with google-auth-library for secure token verification.
- **Supabase**: Used as a database client for fallback and local development.
- **Paystack**: Payment gateway for African transactions.
- **SendGrid**: Email service for account verification and notifications.

### Database
- **Neon Serverless PostgreSQL**: The primary production database solution.

### Key NPM Packages
- `drizzle-orm`, `drizzle-kit`: ORM for database interactions and migrations.
- `@neondatabase/serverless`: PostgreSQL driver.
- `@supabase/supabase-js`: Supabase client.
- `openid-client`, `passport`, `express-session`: For authentication and session management.
- `gsap`: For advanced UI animations.

## Recent Changes

### January 2026 - Admin Dashboard Enhancements
- **Design Overhaul**: Admin dashboard now uses clean, modern design with slate/zinc color palette, moving away from glass-morphism to match creator/brand dashboards
- **Light/Dark Mode**: Fixed theme toggle functionality using `isDark` and `toggleTheme` from ThemeContext
- **Creator Dossiers**: Comprehensive creator profile view with:
  - Profile cards showing total followers (aggregated from social platforms), engagement rate, completed campaigns
  - Full modal with tabs: Overview, Social Stats (Instagram, TikTok, YouTube, Twitter), Campaigns, Payments
  - Edit functionality for bio, location, specialization, languages
- **Brand Dossiers**: Comprehensive brand profile view with:
  - Profile cards showing total campaigns, total spending, creator partnerships
  - Full modal with tabs: Overview, Campaigns, Payments
  - Edit functionality for bio, location, website
- **Database-backed Courses**: Full CRUD operations with audit logging for creator education courses

### January 2026 - Learning Management System (LMS)
- **Course Detail Page**: Full course overview with lesson list, enrollment button, and progress tracking
- **Lesson Viewer**: Content display with markdown-style formatting, video player support, and lesson navigation
- **Progress Tracking**: Per-lesson completion tracking with overall course progress percentage
- **Welcome Course**: Auto-seeded "Welcome to Content Africa" course with 5 comprehensive lessons covering platform onboarding, partnerships, profile optimization, campaign management, and monetization strategies
- **Navigation Flow**: Creator Academy → Course Detail → Lesson Viewer with proper state management via ThemeContext

### January 2026 - Comprehensive Admin Panel Features
- **User Status Management**: Active/Suspended/Banned user filtering with action modals, reason tracking, and status badges
- **KYC Verification System**: Pending queue display, approve/reject workflow with status tracking across pending/approved/rejected states
- **Support Ticket System**: Full ticket management with priority levels (low/medium/high/urgent), status tracking (open/pending/answered/closed), reply functionality, and ticket detail view
- **Notification Center**: Bulk notification sender with recipient filters (all users, creators only, brands only)
- **Reports & Analytics**: Platform statistics dashboard with top creators by earnings, top brands by spending, monthly revenue chart with bar visualization
- **System Settings**: Configurable toggles for maintenance mode, new user registration, email verification requirements, and KYC requirements for payouts
- **Database Schema**: Extended profiles table with accountStatus, emailVerified, mobileVerified, kycStatus fields; added support_tickets, ticket_replies, notifications, notification_templates, and system_settings tables
- **API Routes**: Complete backend at `/api/admin/*` for user actions (suspend/ban/activate), KYC management, ticket handling, bulk notifications, system settings CRUD, and comprehensive platform reports

### January 2026 - Creator Dashboard Monetization Features
- **Services Marketplace**: Full CRUD for creator services with status management (draft/active/paused/archived), pricing, delivery time, and category options
- **Orders Tracking**: Table view of service orders from brands with status badges (pending/accepted/in_progress/delivered/completed)
- **Withdrawal System**: Balance dashboard showing available balance, total earned, total withdrawn, and pending withdrawals; withdrawal request modal with payment method selection (bank_transfer/paystack/mobile_money)
- **Transactions History**: Unified transaction view with earnings, withdrawals, and payments with positive/negative amount indicators
- **Support Tickets**: Two-panel ticket system with ticket list and detail view, create ticket modal, reply functionality for ongoing tickets
- **DashboardTab Extension**: Added 'services' | 'orders' | 'withdraw' | 'transactions' | 'support' tab types
- **State Management**: Separate state for each feature section with proper useEffect triggers when tabs are selected
- **Role Guards**: Creator-only tabs are properly guarded with `!isBrand` checks for services, orders, withdraw tabs

### January 2026 - Onboarding & Campaign Improvements
- **Simplified Creator Onboarding**: Reduced from 7 steps to 3 steps (Basic Info → Social Media → Portfolio)
  - Step 1: Name, handle, country, avatar upload
  - Step 2: Connect social media platforms (Instagram, TikTok, YouTube, Twitter) with Phyllo API integration for auto-fetching stats
  - Step 3: Optional portfolio items (links, videos)
- **Campaign Type Selection**: Added remote/in-person/hybrid options for brand campaigns
  - New `campaignType` field in campaigns schema
  - Visual toggle buttons in campaign creation form
  - Campaign type badges displayed on campaign cards
- **Delete Campaign Functionality**: Brands can now delete their own campaigns
  - Confirmation dialog before deletion
  - Properly removes associated campaign applications
  - Ownership validation in API endpoint
- **Message Content Moderation**: Client-side detection of phone numbers and emails
  - Warning banner displayed when contact info is detected
  - Encourages keeping communications on-platform
- **Enhanced Creator Profile Card**: Comprehensive profile summary in dashboard sidebar
  - Avatar with name, handle, bio preview, location with flag icon
  - Languages display with translate icon
  - Total followers aggregated from all connected platforms
  - Connected platform badges with icons
  - Portfolio preview showing up to 3 items with thumbnail/icon
  - Profile strength indicator with completion percentage
  - Full edit modal for all profile fields: basic info, bio, languages, social platforms (handle + followers), portfolio items (add/edit/delete)
- **Improved Activation Flow**: Email activation now shows role-appropriate messaging
  - New users see "Welcome to Content Africa! Let's get your profile set up..." and redirect to onboarding
  - Returning users see "Account Activated! Redirecting to dashboard..."
  - Tracks onboarded status from API response to display correct messaging
- **Deployment Configuration**: Autoscale deployment configured for 24/7 availability
  - Build: Vite production build
  - Run: Express server with NODE_ENV=production
  - Server uses dynamic PORT from environment for Replit deployment compatibility
- **Database Connection Resilience**: Added retry logic for Neon serverless database
  - `withRetry` wrapper handles database wake-up from sleep (error 57P01)
  - Exponential backoff: 1s, 2s, 4s delays with 3 retry attempts
  - Applied to all critical auth endpoints (activate, login, verify-login)
  - Pool configured with proper timeouts for serverless environment

### January 2026 - External Hosting Preparation
- **Environment Variable Configuration**: All URLs and API keys now configurable via environment variables
  - `APP_URL` for application domain (emails, OAuth callbacks)
  - `GOOGLE_CLIENT_ID` exposed to both frontend and backend
  - `SENDGRID_API_KEY` and `SENDGRID_FROM_EMAIL` for email service
- **Removed Replit Dependencies**: Email service refactored to use direct SendGrid API
- **Deployment Files Created**:
  - `DEPLOYMENT_GUIDE.md`: Complete VPS deployment guide (Node.js, PM2, Nginx, SSL)
  - `ecosystem.config.cjs`: PM2 process manager configuration
  - `.env.example`: Template for all required environment variables
- **Production Build**: Verified `npm run build` creates optimized dist/ folder