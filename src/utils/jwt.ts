import jwt, { SignOptions } from "jsonwebtoken";
import  config from "../config/env"

export interface JwtPayload {
  id: number;
  role: "attendee" | "organizer";
}

export const generateToken = (
  payload: JwtPayload
): string => {
  const options: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>
  };

  return jwt.sign(payload, config.jwt_secret, options);
};

export const verifyToken = (
  token: string
): JwtPayload => {
  return jwt.verify(token, config.jwt_secret) as JwtPayload;
};
