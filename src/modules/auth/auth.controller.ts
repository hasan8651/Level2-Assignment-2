
import type { Request, Response, NextFunction } from "express";
import { loginUser, signupUser } from "./auth.service";
import { loginValidationSchema, signupValidationSchema } from "./auth.validation";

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


export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = loginValidationSchema.parse(req.body);

    const result = await loginUser(validatedData);

  res.status(200).json({
  success: true,
  message: "Login successful",
  data: result
  });
  } catch (error) {
    next(error);
  }
};