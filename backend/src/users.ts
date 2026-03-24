import bcrypt from "bcryptjs";
import { StoredUser } from "./types";

// ─── In-memory user store ────────────────────────────────────────────
const users: StoredUser[] = [];

export function findByEmail(email: string): StoredUser | undefined {
  return users.find((u) => u.email === email);
}

export function findById(id: string): StoredUser | undefined {
  return users.find((u) => u.id === id);
}

export function getAllUsers(): StoredUser[] {
  return users;
}

export async function createUser(
  displayName: string,
  email: string,
  password: string
): Promise<StoredUser> {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user: StoredUser = {
    id: crypto.randomUUID(),
    displayName,
    email,
    avatar: "",
    password: hashedPassword,
  };
  users.push(user);
  return user;
}

export function createOAuthUser(
  id: string,
  displayName: string,
  email: string,
  avatar: string
): StoredUser {
  // Check if already registered via OAuth
  const existing = findByEmail(email);
  if (existing) {
    // Update avatar/name from Google profile
    existing.displayName = displayName;
    existing.avatar = avatar;
    return existing;
  }

  const user: StoredUser = { id, displayName, email, avatar };
  users.push(user);
  return user;
}

export async function verifyPassword(
  plaintext: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plaintext, hashed);
}
