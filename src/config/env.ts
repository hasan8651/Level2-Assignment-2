import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const database_url = process.env.DATABASE_URL;
const jwt_secret = process.env.JWT_SECRET;

if (!database_url) {
  throw new Error("DATABASE_URL is missing in .env file");
}

if (!jwt_secret) {
  throw new Error("JWT_SECRET is missing in .env file");
}

const config  = {
  port: Number(process.env.PORT) || 5000,
  database_url,
  jwt_secret,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d"
};



export default config;