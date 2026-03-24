import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import passport from "passport";
import { Strategy as GoogleStrategy, Profile } from "passport-google-oauth20";
import { config } from "./config";
import "./types"; // loads Express.User augmentation
import { findByEmail, createUser, createOAuthUser, verifyPassword, getAllUsers } from "./users";
import { authenticateToken } from "./middleware";
import { User } from "./types";

// ─── Passport Google Strategy ────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID: config.googleClientId,
      clientSecret: config.googleClientSecret,
      callbackURL: "/auth/google/callback",
    },
    (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
      const user = createOAuthUser(
        profile.id,
        profile.displayName,
        profile.emails?.[0]?.value || "",
        profile.photos?.[0]?.value || ""
      );
      done(null, user);
    }
  )
);

// ─── Helpers ─────────────────────────────────────────────────────────
function signToken(user: User): string {
  return jwt.sign(
    { id: user.id, displayName: user.displayName, email: user.email, avatar: user.avatar },
    config.jwtSecret,
    { expiresIn: "24h" }
  );
}

function setTokenCookie(res: express.Response, user: User): void {
  const token = signToken(user);
  res.cookie("token", token, {
    httpOnly: true,
    secure: false, // set true in production with HTTPS
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  });
}

// ─── Express app ─────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(passport.initialize());

// ─── Email/Password Routes ──────────────────────────────────────────

app.post("/auth/register", async (req, res) => {
  try {
    const { displayName, email, password } = req.body;

    if (!displayName || !email || !password) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    if (findByEmail(email)) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }

    const user = await createUser(displayName, email, password);
    setTokenCookie(res, user);
    res.json({ user: { id: user.id, displayName: user.displayName, email: user.email, avatar: user.avatar } });
  } catch {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const user = findByEmail(email);
    if (!user || !user.password) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    setTokenCookie(res, user);
    res.json({ user: { id: user.id, displayName: user.displayName, email: user.email, avatar: user.avatar } });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

// ─── Google OAuth Routes ─────────────────────────────────────────────

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: `${config.clientUrl}/?error=auth_failed` }),
  (req, res) => {
    const user = req.user as User;
    setTokenCookie(res, user);
    res.redirect(`${config.clientUrl}/dashboard`);
  }
);

app.get(
  "/users/test",
  (req, res) => {
    res.json({ user: getAllUsers(), message: "Users test" });
  }
);

// ─── Protected Routes ────────────────────────────────────────────────

app.get("/auth/me", authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

app.post("/auth/logout", (_req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

// ─── Start server ────────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`✓ Server running on http://localhost:${config.port}`);
});
