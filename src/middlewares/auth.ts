import { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";

export enum UserRole {
  ADMIN = "ADMIN",
  USER = "USER",
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: string;
        emailVerified: boolean;
      };
    }
  }
}

const authMiddleware = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try{
        // get user session from BetterAuth
    const session = await auth.api.getSession({ headers: req.headers as any });
    if (!session) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (!session.user.emailVerified) {
      return res
        .status(403)
        .json({ success: false, message: "Email not verified" });
    }
    if (roles.length > 0 && !roles.includes(session.user.role as UserRole)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }
    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role as string,
      emailVerified: session.user.emailVerified,
    };

    next();
    }catch(error){
        next(error);
    }
  };
};
export default authMiddleware;
