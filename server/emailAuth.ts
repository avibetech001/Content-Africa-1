import type { Express, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { db, withRetry } from "./db";
import { users, profiles } from "../shared/schema";
import { eq } from "drizzle-orm";
import { sendWelcomeEmail, sendActivationEmail, sendLoginLinkEmail } from "./emailService";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const ALLOWED_COUNTRIES = [
  "Nigeria",
  "Kenya", 
  "South Africa",
  "Ghana",
  "Botswana",
  "Uganda",
  "Algeria",
  "Morocco"
];

declare module "express-session" {
  interface SessionData {
    userId?: string;
    user?: {
      id: string;
      email: string;
      firstName?: string;
      lastName?: string;
      isActivated?: boolean;
      role?: string;
      claims: {
        sub: string;
        email: string;
      };
    };
  }
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function registerEmailAuthRoutes(app: Express): void {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, fullName, country, role } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      if (!password || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }

      if (!country || !ALLOWED_COUNTRIES.includes(country)) {
        return res.status(400).json({ 
          message: "Registration is only available in: " + ALLOWED_COUNTRIES.join(", ")
        });
      }

      const [existingUser] = await withRetry(() => 
        db.select().from(users).where(eq(users.email, email.toLowerCase()))
      );
      if (existingUser) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const [newUser] = await withRetry(() => 
        db.insert(users).values({
          email: email.toLowerCase(),
          password: hashedPassword,
          firstName: fullName?.split(" ")[0] || "",
          lastName: fullName?.split(" ").slice(1).join(" ") || "",
          authProvider: "email",
          isActivated: true,
          country
        }).returning()
      );

      const [newProfile] = await withRetry(() => 
        db.insert(profiles).values({
          id: newUser.id,
          userId: newUser.id,
          email: email.toLowerCase(),
          fullName: fullName || "",
          role: role || "creator",
          location: country || "",
          onboarded: false,
          emailVerified: true,
        }).returning()
      );

      // Send welcome email (don't wait for it)
      sendWelcomeEmail(email, fullName || email, role || "creator").catch(console.error);

      // Auto-login the user
      req.session.userId = newUser.id;
      req.session.user = {
        id: newUser.id,
        email: newUser.email!,
        firstName: newUser.firstName || undefined,
        lastName: newUser.lastName || undefined,
        isActivated: true,
        role: newProfile.role,
        claims: {
          sub: newUser.id,
          email: newUser.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: "Account created successfully!",
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          isActivated: true
        },
        profile: newProfile
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  app.post("/api/auth/activate", async (req: Request, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ message: "Activation token is required" });
      }

      const [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.activationToken, token))
      );

      if (!user) {
        return res.status(400).json({ message: "Invalid activation token" });
      }

      if (user.activationTokenExpires && new Date() > user.activationTokenExpires) {
        return res.status(400).json({ message: "Activation token has expired. Please request a new one." });
      }

      await withRetry(() => 
        db.update(users)
          .set({ 
            isActivated: true, 
            activationToken: null, 
            activationTokenExpires: null,
            updatedAt: new Date()
          })
          .where(eq(users.id, user.id))
      );

      await withRetry(() => 
        db.update(profiles)
          .set({ emailVerified: true, updatedAt: new Date() })
          .where(eq(profiles.userId, user.id))
      );

      const [profile] = await withRetry(() => 
        db.select().from(profiles).where(eq(profiles.userId, user.id))
      );

      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        email: user.email!,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        isActivated: true,
        role: profile?.role,
        claims: {
          sub: user.id,
          email: user.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: "Account activated successfully",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isActivated: true
        },
        profile: profile || null
      });
    } catch (error) {
      console.error("Activation error:", error);
      res.status(500).json({ message: "Failed to activate account" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      if (!password) {
        return res.status(400).json({ message: "Password is required" });
      }

      const [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.email, email.toLowerCase()))
      );

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      if (!user.password) {
        return res.status(401).json({ message: "Please sign in with Google or reset your password" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      if (!user.isActivated) {
        const activationToken = generateToken();
        const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        
        await withRetry(() => 
          db.update(users)
            .set({ activationToken, activationTokenExpires: tokenExpires })
            .where(eq(users.id, user.id))
        );
        
        await sendActivationEmail(email, activationToken, user.firstName || email);
        
        return res.status(403).json({
          message: "Please verify your email first. We've sent a new verification email.",
          requiresActivation: true
        });
      }

      const [profile] = await withRetry(() => 
        db.select().from(profiles).where(eq(profiles.userId, user.id))
      );

      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        email: user.email!,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        isActivated: true,
        role: profile?.role,
        claims: {
          sub: user.id,
          email: user.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isActivated: true
        },
        profile: profile || null
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/verify-login", async (req: Request, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ message: "Login token is required" });
      }

      const [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.activationToken, token))
      );

      if (!user) {
        return res.status(400).json({ message: "Invalid or expired login link" });
      }

      if (user.activationTokenExpires && new Date() > user.activationTokenExpires) {
        return res.status(400).json({ message: "Login link has expired. Please request a new one." });
      }

      await withRetry(() => 
        db.update(users)
          .set({ activationToken: null, activationTokenExpires: null, updatedAt: new Date() })
          .where(eq(users.id, user.id))
      );

      const [profile] = await withRetry(() => 
        db.select().from(profiles).where(eq(profiles.userId, user.id))
      );

      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        email: user.email!,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        isActivated: true,
        role: profile?.role,
        claims: {
          sub: user.id,
          email: user.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isActivated: true
        },
        profile: profile || null
      });
    } catch (error) {
      console.error("Verify login error:", error);
      res.status(500).json({ message: "Login verification failed" });
    }
  });

  app.post("/api/auth/resend-activation", async (req: Request, res: Response) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));

      if (!user) {
        return res.status(404).json({ message: "No account found with this email" });
      }

      if (user.isActivated) {
        return res.status(400).json({ message: "Account is already activated" });
      }

      const activationToken = generateToken();
      const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await db.update(users)
        .set({ activationToken, activationTokenExpires: tokenExpires })
        .where(eq(users.id, user.id));

      await sendActivationEmail(email, activationToken, user.firstName || email);

      res.json({ message: "Activation email sent. Please check your inbox." });
    } catch (error) {
      console.error("Resend activation error:", error);
      res.status(500).json({ message: "Failed to resend activation email" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/allowed-countries", (_req: Request, res: Response) => {
    res.json({ countries: ALLOWED_COUNTRIES });
  });

  app.get("/api/auth/user", async (req: Request, res: Response) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser?.claims?.sub) {
        return res.status(401).json(null);
      }

      const [user] = await db.select().from(users).where(eq(users.id, sessionUser.claims.sub));
      if (!user) {
        return res.status(401).json(null);
      }

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        isActivated: user.isActivated
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      res.clearCookie("connect.sid");
      res.redirect('/');
    });
  });

  app.post("/api/proposals/guest", async (req: Request, res: Response) => {
    try {
      const { email, fullName, country, creatorId, message, budget, campaignType } = req.body;

      if (!email || !creatorId) {
        return res.status(400).json({ message: "Email and creator are required" });
      }

      if (!country || !ALLOWED_COUNTRIES.includes(country)) {
        return res.status(400).json({ 
          message: "Service is only available in: " + ALLOWED_COUNTRIES.join(", ")
        });
      }

      let user;
      const [existingUser] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
      
      if (existingUser) {
        user = existingUser;
      } else {
        const activationToken = generateToken();
        const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const [newUser] = await db.insert(users).values({
          email: email.toLowerCase(),
          firstName: fullName?.split(" ")[0] || "",
          lastName: fullName?.split(" ").slice(1).join(" ") || "",
          authProvider: "email",
          isActivated: false,
          activationToken,
          activationTokenExpires: tokenExpires,
          country
        }).returning();

        await db.insert(profiles).values({
          id: newUser.id,
          userId: newUser.id,
          email: email.toLowerCase(),
          fullName: fullName || "",
          role: "brand",
          location: country || "",
          onboarded: false,
        });

        await sendActivationEmail(email, activationToken, fullName || email);
        user = newUser;
      }

      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id));

      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        email: user.email!,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        isActivated: user.isActivated || false,
        role: profile?.role || 'brand',
        claims: {
          sub: user.id,
          email: user.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: user.isActivated 
          ? "Proposal submitted successfully" 
          : "Proposal submitted! Please check your email to activate your account for full access.",
        requiresActivation: !user.isActivated,
        user: {
          id: user.id,
          email: user.email,
          isActivated: user.isActivated
        },
        profile
      });
    } catch (error) {
      console.error("Guest proposal error:", error);
      res.status(500).json({ message: "Failed to submit proposal" });
    }
  });

  // Google OAuth redirect callback - handles redirect mode from Google Identity Services
  app.post("/api/auth/google-callback", async (req: Request, res: Response) => {
    // Get the frontend base URL from environment or request headers
    const getFrontendUrl = () => {
      // In production/Replit, use the public domain
      const replitDomain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS;
      if (replitDomain) {
        return `https://${replitDomain.split(',')[0]}`;
      }
      // Fallback to request origin or localhost
      const origin = req.get('origin') || req.get('referer');
      if (origin) {
        try {
          const url = new URL(origin);
          return `${url.protocol}//${url.host}`;
        } catch {}
      }
      return 'http://localhost:5000';
    };
    
    const frontendUrl = getFrontendUrl();
    
    try {
      const { credential, g_csrf_token } = req.body;
      
      if (!credential) {
        console.error("No credential in Google callback");
        return res.redirect(`${frontendUrl}/?google_error=no_credential`);
      }

      // Verify Google JWT token
      let payload;
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        payload = ticket.getPayload();
      } catch (verifyError) {
        console.error("Google token verification failed:", verifyError);
        return res.redirect(`${frontendUrl}/?google_error=invalid_token`);
      }

      if (!payload) {
        return res.redirect(`${frontendUrl}/?google_error=no_payload`);
      }
      
      const { email, given_name, family_name, picture, sub: googleId } = payload;

      if (!email) {
        return res.redirect(`${frontendUrl}/?google_error=no_email`);
      }

      // Check if user exists
      let [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.email, email.toLowerCase()))
      );

      if (user) {
        // Existing user - log them in
        const [profile] = await withRetry(() => 
          db.select().from(profiles).where(eq(profiles.userId, user.id))
        );

        req.session.userId = user.id;
        req.session.user = {
          id: user.id,
          email: user.email!,
          firstName: user.firstName || given_name || undefined,
          lastName: user.lastName || family_name || undefined,
          isActivated: true,
          role: profile?.role,
          claims: {
            sub: user.id,
            email: user.email!,
          },
        };

        // Update user to be activated if they weren't
        if (!user.isActivated) {
          await withRetry(() => 
            db.update(users)
              .set({ isActivated: true, authProvider: "google", profileImageUrl: picture })
              .where(eq(users.id, user.id))
          );
          await withRetry(() => 
            db.update(profiles)
              .set({ emailVerified: true })
              .where(eq(profiles.userId, user.id))
          );
        }

        await new Promise<void>((resolve, reject) => {
          req.session.save((err) => {
            if (err) reject(err);
            else resolve();
          });
        });

        // Redirect to frontend with success - App.tsx will detect auth state
        return res.redirect(`${frontendUrl}/`);
      }

      // New user - redirect back with credential for country selection
      // The frontend will handle the country selection and make a POST to /api/auth/google
      const encodedCredential = encodeURIComponent(credential);
      return res.redirect(`${frontendUrl}/?credential=${encodedCredential}`);
    } catch (error) {
      console.error("Google callback error:", error);
      return res.redirect(`${frontendUrl}/?google_error=server_error`);
    }
  });

  // Google OAuth endpoints
  app.post("/api/auth/google", async (req: Request, res: Response) => {
    try {
      const { credential, role, country } = req.body;

      if (!credential) {
        return res.status(400).json({ message: "Google credential is required" });
      }

      // Verify Google JWT token with proper signature validation
      let payload;
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        payload = ticket.getPayload();
      } catch (verifyError) {
        console.error("Google token verification failed:", verifyError);
        return res.status(401).json({ message: "Invalid Google credential" });
      }

      if (!payload) {
        return res.status(401).json({ message: "Invalid Google credential" });
      }
      
      const { email, given_name, family_name, picture, sub: googleId } = payload;

      if (!email) {
        return res.status(400).json({ message: "Email not provided by Google" });
      }

      // Check if user exists
      let [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.email, email.toLowerCase()))
      );

      if (user) {
        // Existing user - log them in
        const [profile] = await withRetry(() => 
          db.select().from(profiles).where(eq(profiles.userId, user.id))
        );

        req.session.userId = user.id;
        req.session.user = {
          id: user.id,
          email: user.email!,
          firstName: user.firstName || given_name || undefined,
          lastName: user.lastName || family_name || undefined,
          isActivated: true,
          role: profile?.role,
          claims: {
            sub: user.id,
            email: user.email!,
          },
        };

        // Update user to be activated if they weren't
        if (!user.isActivated) {
          await withRetry(() => 
            db.update(users)
              .set({ isActivated: true, authProvider: "google", profileImageUrl: picture })
              .where(eq(users.id, user.id))
          );
          await withRetry(() => 
            db.update(profiles)
              .set({ emailVerified: true })
              .where(eq(profiles.userId, user.id))
          );
        }

        await new Promise<void>((resolve, reject) => {
          req.session.save((err) => {
            if (err) reject(err);
            else resolve();
          });
        });

        return res.json({
          message: "Login successful",
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName || given_name,
            lastName: user.lastName || family_name,
            isActivated: true
          },
          profile: profile || null
        });
      }

      // New user - create account (requires country for new signups)
      if (!country || !ALLOWED_COUNTRIES.includes(country)) {
        return res.status(400).json({ 
          message: "Please select your country",
          requiresCountry: true
        });
      }

      const [newUser] = await withRetry(() => 
        db.insert(users).values({
          email: email.toLowerCase(),
          firstName: given_name || "",
          lastName: family_name || "",
          profileImageUrl: picture,
          authProvider: "google",
          isActivated: true,
          country
        }).returning()
      );

      const [newProfile] = await withRetry(() => 
        db.insert(profiles).values({
          id: newUser.id,
          userId: newUser.id,
          email: email.toLowerCase(),
          fullName: `${given_name || ""} ${family_name || ""}`.trim(),
          role: role || "creator",
          location: country || "",
          avatarUrl: picture,
          emailVerified: true,
          onboarded: false,
        }).returning()
      );

      req.session.userId = newUser.id;
      req.session.user = {
        id: newUser.id,
        email: newUser.email!,
        firstName: newUser.firstName || undefined,
        lastName: newUser.lastName || undefined,
        isActivated: true,
        role: newProfile?.role,
        claims: {
          sub: newUser.id,
          email: newUser.email!,
        },
      };

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      res.json({
        message: "Account created successfully",
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          isActivated: true
        },
        profile: newProfile
      });
    } catch (error) {
      console.error("Google auth error:", error);
      res.status(500).json({ message: "Google authentication failed" });
    }
  });
}

export const isEmailAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if ((req.session as any)?.user?.claims?.sub) {
    (req as any).user = (req.session as any).user;
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

export const requireActivation = (req: Request, res: Response, next: NextFunction) => {
  if ((req.session as any)?.user?.isActivated === false) {
    return res.status(403).json({ 
      message: "Please activate your account to access this feature",
      requiresActivation: true
    });
  }
  return next();
};
