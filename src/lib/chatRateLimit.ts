import type { NextFunction, Request, Response } from "express";

const hits = new Map<string, { count: number, resetAt: number }>();
const WINDOWS_MS = 60_000;  // 1 minute
const MAX_REQUEST = 4;  // per IP per minute

export function chatRateLimit(req: Request, res: Response, next: NextFunction){
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const current = hits.get(ip);

    if(!current || now > current.resetAt) {
        hits.set(ip, { count: 1, resetAt: now + WINDOWS_MS });
        return next();
    }

    if(current.count >= MAX_REQUEST){
        return res.status(429).json({ message: "Too many request, Please try again later." });
    }

    current.count += 1;
    next();
}