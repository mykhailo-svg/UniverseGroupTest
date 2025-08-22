import jwt from "jsonwebtoken";
import type { AuthenticatedRequest, AuthTokenPayload } from "../globalTypes";
import type { NextFunction, Response } from "express";

export function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  const token = header?.split?.(" ")[1];

  if (!token) return res.status(401).json({ error: "no token" });

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "verysecret"
    ) as AuthTokenPayload;

    req.userId = payload.id;

    next();
  } catch (e) {
    return res.status(401).json({ error: "invalid token" });
  }
}
