import type { Express, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db, withRetry } from "./db";
import { users, profiles } from "../shared/schema";
import { eq } from "drizzle-orm";
import { sendActivationEmail, sendLoginLinkEmail } from "./emailService";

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
      const { email, fullName, country, role } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      if (!country || !ALLOWED_COUNTRIES.includes(country)) {
        return res.status(400).json({ 
          message: "Registration is only available in: " + ALLOWED_COUNTRIES.join(", ")
        });
      }

      const [existingUser] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
      if (existingUser) {
        if (existingUser.isActivated) {
          return res.status(409).json({ message: "An account with this email already exists" });
        }
        const activationToken = generateToken();
        const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        
        await db.update(users)
          .set({ 
            activationToken, 
            activationTokenExpires: tokenExpires,
            firstName: fullName?.split(" ")[0] || existingUser.firstName,
            lastName: fullName?.split(" ").slice(1).join(" ") || existingUser.lastName,
            country
          })
          .where(eq(users.id, existingUser.id));
        
        await sendActivationEmail(email, activationToken, fullName || email);
        
        return res.json({
          message: "Activation email sent. Please check your inbox.",
          requiresActivation: true
        });
      }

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

      const [newProfile] = await db.insert(profiles).values({
        id: newUser.id,
        userId: newUser.id,
        email: email.toLowerCase(),
        fullName: fullName || "",
        role: role || "creator",
        location: country || "",
        onboarded: false,
      }).returning();

      await sendActivationEmail(email, activationToken, fullName || email);

      res.json({
        message: "Account created. Please check your email to activate your account.",
        requiresActivation: true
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
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const [user] = await withRetry(() => 
        db.select().from(users).where(eq(users.email, email.toLowerCase()))
      );

      if (!user) {
        return res.status(404).json({ message: "No account found with this email. Please sign up first." });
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
        
        return res.json({
          message: "Your account is not activated. We've sent a new activation email.",
          requiresActivation: true
        });
      }

      const loginToken = generateToken();
      const tokenExpires = new Date(Date.now() + 15 * 60 * 1000);

      await withRetry(() => 
        db.update(users)
          .set({ activationToken: loginToken, activationTokenExpires: tokenExpires })
          .where(eq(users.id, user.id))
      );

      await sendLoginLinkEmail(email, loginToken, user.firstName || email);

      res.json({
        message: "Login link sent to your email. Please check your inbox.",
        emailSent: true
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
