import { Request, Response, NextFunction } from "express";

export const notFound = (req: Request, res: Response, next: NextFunction) => {
    res.status(404).json({
        success: false,
        message: "API Endpoint Not Found",
        path: req.originalUrl,
        timestamp: new Date().toISOString() 
    });
};