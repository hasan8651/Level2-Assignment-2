
import type { Request, Response, NextFunction } from "express";
import { signupUser } from "./auth.service";
import { signupValidationSchema } from "./auth.validation";

export const signupController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = signupValidationSchema.parse(req.body);
    const user = await signupUser(validatedData);

    res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user
    });
  } catch (error) {
    next(error);
  }
};
