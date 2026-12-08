
import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/app-error";
import { generateToken } from "../../utils/jwt";

interface SignupData {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer" | undefined;
}

export const signupUser = async (payload: SignupData) => {
  const { name, email, password, role } = payload;

  const existingUser = await pool.query(
  "SELECT id FROM users WHERE email = $1",
  [email]
  );

  if (existingUser.rows.length > 0) {
  throw new AppError("Email already exists", 409);
}

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role || "attendee"]
  );

  return result.rows[0];
};


interface LoginData {
  email: string;
  password: string;
}

export const loginUser = async (payload: LoginData) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError("Invalid email or password", 401);
  }

  const user = result.rows[0];

  const isPasswordMatched = await bcrypt.compare(
  password,
  user.password
  );

  if (!isPasswordMatched) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken({
  id: user.id,
  role: user.role
  });

  return {
  token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
    }
  };
};
