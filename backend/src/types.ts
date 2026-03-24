export interface User {
  id: string;
  displayName: string;
  email: string;
  avatar: string;
}

export interface StoredUser extends User {
  password?: string; // undefined for Google OAuth users
}

// Augment Express to type req.user globally
declare global {
  namespace Express {
    interface User {
      id: string;
      displayName: string;
      email: string;
      avatar: string;
    }
  }
}
