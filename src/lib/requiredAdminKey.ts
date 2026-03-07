import type { NextFunction, Request, Response } from "express"

export function requiredAdminKey(req: Request, res: Response, next: NextFunction){
    const incomingKey = req.header("x-admin-key");
    const expectedKey = process.env.ADMIN_INGEST_KEY;

    if (!expectedKey) {
        return res.status(500).json({ message: "Server misconfigured: missing ADMIN_INGEST_KEY" });
    }

    if (!incomingKey || incomingKey !== expectedKey) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    next();
}
