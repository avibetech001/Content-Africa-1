# Content Africa - Influencer Marketing Platform

## Overview

Content Africa is an influencer marketing platform that connects African content creators with brands for sponsored campaigns. The platform enables brands to discover and collaborate with creators across the continent, while providing creators with tools to manage their profiles, track campaigns, and receive payments.

Key features include:
- AI-powered creator discovery and matching using Google Gemini
- Creator profile management with social platform integration
- Campaign creation, management, and analytics
- Role-based dashboards for creators, brands, and admins
- Real-time messaging and payment tracking

## Recent Changes

**January 16, 2026 - Advanced GSAP Animation Features**
- Branded loading screen: Animated logo reveal with SVG stroke drawing, letter-by-letter text animation, and progress bar
- Text splitting animations: Hero headline now animates word-by-word and letter-by-letter with 3D perspective effects
- GradientTextSplit component: Gradient text with individual letter animations using back.out easing
- Parallax scroll effects: Floating, rotating, and scale-on-scroll elements in background (ParallaxBackground, FloatingElement, RotatingElement, ScaleOnScroll)
- SVG stroke drawing: DecorativeLine and AnimatedIcon components (wave, zigzag, curve, underline patterns) - free alternative to GSAP DrawSVG plugin
- All repeating animations now have proper cleanup on unmount to prevent memory leaks
- Removed DotGrid and SparkleManager background components for cleaner UI

**January 16, 2026 - GSAP Animation System**
- Added comprehensive GSAP animation system across the entire website
- Page transitions: All pages now smoothly slide in when navigating (PageTransition component)
- Hero section: Sequential entrance animation for badge, title, subtitle, buttons, preview, and trust section
- Features section: Scroll-triggered header reveal and staggered card animations with hover effects
- Stats section: Scroll-triggered container and stat item animations
- Creators Grid: Scroll-triggered header and button animations
- Final CTA: Scroll-triggered entrance animation
- Created reusable animation utilities (useGSAP.ts, PageTransition.tsx) for future components

**January 16, 2026 - Logo Branding Update**
- Updated entire website to use new Content Africa logo (play button with Africa continent map cutout)
- Logo now appears consistently in: Navbar, Footer, Dashboard sidebar, Admin Dashboard sidebar
- Updated favicon to match new branding

**January 16, 2026 - Navigation & Messaging Improvements**
- Replaced "Pricing" page with "Creator Academy" - a courses page for creators with 8 curated courses
- Creator Academy features: course cards with categories (Beginner/Intermediate/Advanced), duration, lessons, instructor info, ratings
- Login button now leads to login mode, Sign Up button leads to signup mode (authMode state added to context)
- Improved messaging error messages: now shows friendly explanations instead of generic "Failed to send message"
- When messaging rule is violated, users see the specific reason and helpful hints

**January 16, 2026 - Brand Dashboard Enhancement**
- Brand dashboard now has 7 functional tabs: Dashboard, Influencer Search, Campaign Management, Analytics, Budget, Payments, Invoices
- Separated Influencer Search from Analytics into its own tab with creator search and AI discovery functionality
- Campaign Management tab for brands shows: stats cards (total/active campaigns, applications, total budget), campaign list with status/budget/niche, create/edit/delete actions
- Budget tab shows: budget summary stats, budget allocation by campaign, monthly spending chart (calculated from real campaign data), campaign budgets table
- Payments tab shows: payment stats, recent transactions, payment methods management, pending creator payments with Pay Now functionality
- Invoices tab shows: invoice stats, searchable invoice table with status filtering, view/download actions
- All tabs use real data from myCampaigns and proposals state instead of placeholder data
- Monthly spending chart now calculates bars based on actual campaign creation dates and budgets

**January 16, 2026 - Brand Features & Messaging**
- Added full campaign creation modal for brands with fields: title, description, budget, niche, deadline, deliverables, target audience, requirements
- Header "Create Campaign" button opens modal for brands, navigates to marketplace for creators
- Brand-to-creator messaging: "Message" button added to creator profile view allowing direct messaging
- Messaging modal with subject and message fields, sends to /api/messages endpoint
- Fixed avatar fallbacks across the app to use initial-based gradient avatars instead of external picsum.photos
- All new modals use premium burgundy/champagne color scheme consistently

**January 16, 2026 - Premium Color Scheme Implementation**
- Implemented luxury premium color palette: Champagne Beige (#F2E5C6), Sand Gold (#F2D900), Burgundy (#75162D), Dark Maroon (#560B18), Deep Wine (#3B010B)
- Dark mode is now the default theme for a sophisticated premium experience
- Both light and dark modes share the same premium aesthetic:
  - Light mode: Warm cream (#FDF9F3) background with burgundy text, champagne glass panels, gold accents
  - Dark mode: Deep wine background with champagne text, burgundy glass panels, gold accents
- Hero and Navbar buttons use burgundy-to-wine gradients with champagne text
- Glass panels, cards, and backgrounds feature wine/burgundy tones with champagne accents
- Text gradients use burgundy → gold → dark-maroon for premium headlines
- Enhanced shadow effects with burgundy/wine undertones in both modes

**January 16, 2026 - Tailwind v4 Dark Mode Fix**
- Added `@custom-variant dark` directive to enable class-based dark mode in Tailwind v4
- This fixes the issue where Tailwind's `dark:` variants weren't responding to the `.dark` class toggle

**January 16, 2026 - Layout & Theme Improvements**
- Fixed light mode to work across entire website by moving theme styles to html element instead of body
- Added `.glass` utility class with proper light/dark mode variants
- Updated all CSS dark mode selectors to use `html.dark` prefix for consistency
- Changed stats section to 2-column grid on mobile (grid-cols-2) for better readability
- Reduced dashboard preview height from 720px to 480px/560px for a more compact layout
- Made AI Creator Discovery section more compact with reduced padding and smaller typography

**January 16, 2026 - Light Mode & Auth Page Updates**
- Fixed glass-panel CSS class to have proper light mode styling (white translucent background)
- Added dark mode variant for glass-panel to maintain dark theme appearance
- Updated sign-in/login page with new background image featuring African content creator

**January 16, 2026 - Tailwind CSS Production Build Migration**
- Migrated from Tailwind CSS CDN (development-only) to build-time processing using @tailwindcss/vite plugin
- Updated vite.config.ts to include tailwindcss() plugin for proper CSS bundling
- Created src/index.css with Tailwind v4 @import and @theme directives for custom design tokens
- Updated tailwind.config.js to use ESM imports instead of CommonJS require()
- Production builds now generate proper CSS bundles with all styles included
- Removed CDN script from index.html for cleaner production deployment

**January 16, 2026 - Security Hardening**
- Added Helmet middleware for secure HTTP headers (XSS protection, clickjacking prevention, MIME sniffing protection)
- Implemented rate limiting: 100 requests/15 min for general API, 10 requests/15 min for auth endpoints
- Added HPP (HTTP Parameter Pollution) protection
- Removed hardcoded Supabase JWT token from source code, now uses environment variables
- Proper middleware ordering: CORS → Helmet → HPP → Rate Limiting

**January 14, 2026 - Discovery Page Redesign**
- Redesigned Discovery page layout to match new reference design
- New header with "Influencers & UGC Creators" title and descriptive subtitle
- Simplified inline filters with niche dropdown and expandable filter panel
- Full-bleed portrait creator cards (4:5 aspect ratio) with gradient overlay
- Name and colorful niche tags displayed at bottom of each card
- Dynamic niche tag colors based on category type with +X indicator for additional tags
- 4-column responsive grid (1/2/3/4 columns based on screen size)
- Load More pagination instead of numbered pages
- "Try AI Search" CTA with sparkle icon
- Footer with navigation links and social icons

**January 14, 2026 - Demo Data Removal & Real Data Integration**
- Removed all hardcoded demo/mock data from the application
- Deleted 5 demo creator profiles from the database (c4-amara-okafor, c5-david-asante, c1-zainab-aliyu, c2-kofi-mensah, c3-nala-styles)
- Cleared seed data arrays in dbService.ts (INITIAL_PROFILES and INITIAL_CAMPAIGNS now empty)
- Updated all components to fetch real data from APIs with appropriate empty states:
  - CreatorsGrid: Fetches verified creators from API, shows empty state when none exist
  - DashboardPage: Empty states for proposals, recommendations, and activity sections
  - DashboardPreview: Generic placeholders instead of hardcoded names
  - CreatorProfileView: Dynamic data loading for stats, portfolio, services, audience, reviews with neutral placeholders ("--") when data is unavailable
- Fixed stale data issue in CreatorProfileView by clearing state before each profile fetch

**January 14, 2026 - Enhanced Creator Onboarding & Admin Dossiers**
- Implemented comprehensive 7-step creator onboarding: Basic Info, Location/Availability, Social Media Accounts (with stats), Services & Rates, Audience Insights, Contact & Preferences, Review & Submit
- Discovery page now only displays verified creators (is_verified = true)
- Added Admin Creator Dossiers feature with full profile viewing and inline editing capabilities
- All enriched profile data stored in extendedData JSON field (niche, platforms, services, audience, contact, preferences, pastClients)
- Dossier editable fields include: primary niche (dropdown), total reach, engagement rate, platform details, contact info, past clients

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite with React plugin
- **Styling**: Tailwind CSS with custom design system (dark/light mode support)
- **State Management**: React Context API for global state (theme, auth, user data)
- **Data Fetching**: TanStack React Query for server state management
- **UI Components**: Custom component library with glass-morphism design patterns

The frontend uses a single-page application pattern with view-based routing managed through React state rather than a router library. Views include: landing, auth, discovery, dashboard, profile, onboarding, admin, and creators pages.

### Backend Architecture
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript compiled with tsx
- **API Pattern**: RESTful endpoints under `/api` prefix
- **Development**: Concurrent server (port 3001) and Vite dev server (port 5000) with proxy configuration

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: Neon Serverless PostgreSQL (production) with Supabase fallback client
- **Schema Location**: `shared/schema.ts`
- **Key Tables**: users, sessions, profiles, campaigns, campaign_applications, messages, payments, analytics

The schema supports multi-role users (creator, brand, admin) with extended JSON data for flexible creator profile attributes like platform stats and audience demographics.

### Authentication System
- **Provider**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Passport.js**: OIDC strategy for authentication flow
- **Protected Routes**: `isAuthenticated` middleware for API protection

Authentication flow: `/api/login` → Replit OIDC → callback → session creation → `/api/auth/user` for session validation.

### AI Integration
- **Provider**: Google Gemini API (`@google/genai`)
- **Model**: gemini-3-flash-preview
- **Features**: Campaign idea generation, creator matching/scouting
- **Response Format**: Structured JSON with schema validation

### Payment Systems
- **Paystack**: African payments (NGN, GHS, ZAR, USD)
  - Transaction initialization, verification, and transfers
  - Bank account resolution for creator payouts
  - File: `server/paystackService.ts`

## External Dependencies

### APIs and Services
- **Google Gemini API**: AI-powered content generation and creator matching
- **Replit Auth**: OpenID Connect authentication provider
- **Supabase**: Database client for fallback/local development mode
- **Paystack**: African payment processing (cards, bank transfers, mobile money)

### Database
- **Neon Serverless PostgreSQL**: Primary production database
- **Connection**: WebSocket-based serverless connection pool

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit`: Database ORM and migrations
- `@neondatabase/serverless`: PostgreSQL driver
- `@supabase/supabase-js`: Supabase client (used in dbService)
- `openid-client`: OIDC authentication
- `passport` + `express-session`: Session management
- `three` + `gsap`: 3D graphics and animations for UI effects

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `GEMINI_API_KEY`: Google AI API key
- `SESSION_SECRET`: Express session secret
- `REPL_ID`: Replit deployment identifier
- `ISSUER_URL`: OIDC issuer (defaults to Replit)
- `PAYSTACK_SECRET_KEY`: Paystack API secret key for African payments
- `ADMIN_SECRET_CODE`: Secret code for admin registration