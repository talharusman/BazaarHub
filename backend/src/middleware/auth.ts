import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role, TokenData } from "../types";

// A normal request, plus the logged-in user (filled in by requireAuth)
export type AuthRequest = Request & { user?: TokenData };

// Check the token in the "Authorization: Bearer ..." header
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Please log in" });
  }
  try {
    const token = header.slice(7);
    req.user = jwt.verify(token, process.env.JWT_SECRET as string) as TokenData;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Only let users with one of the given roles continue (use after requireAuth)
export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You are not allowed to do this" });
    }
    next();
  };
}
