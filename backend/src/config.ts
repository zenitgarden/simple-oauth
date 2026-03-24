import dotenv from "dotenv";
dotenv.config();

export const config = {
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  jwtSecret: process.env.JWT_SECRET || "default-jwt-secret",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  port: parseInt(process.env.PORT || "5000", 10),
};
