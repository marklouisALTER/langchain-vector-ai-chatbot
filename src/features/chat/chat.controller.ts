
import type { Request, Response } from "express";
import { chatService } from "./chat.service.js";

const memoryStore: Record<string, string[]> = {}; 
const MAX_QUESTION_LENGTH = 500;
const MAX_SESSIONS = 2000;
const MAX_HISTORY_ITEMS = 20;

export const chatController = {
    async sendChat(req: Request, res:Response) {
        const { question, sessionId } = req.body;  

        if(typeof question !== "string" || typeof sessionId !== "string"){
            return res.status(400).json({ message: "question and sessionId must be strings" });
        }


        if (!question.trim() || question.length > MAX_QUESTION_LENGTH) {
            return res.status(400).json({ message: `question must be 1-${MAX_QUESTION_LENGTH} chars` });
        }

        if (!/^[a-zA-Z0-9_-]{8,64}$/.test(sessionId)) {
            return res.status(400).json({ message: "Invalid sessionId format" });
        }
        if (!memoryStore[sessionId] && Object.keys(memoryStore).length >= MAX_SESSIONS) {
            return res.status(429).json({ message: "Server busy. Try again later." });
        }

        if (!memoryStore[sessionId]) memoryStore[sessionId] = [];

        const convHistory = memoryStore[sessionId];
        try {
            const result = await chatService.chatBot(question, convHistory);

            convHistory.push(question, result);
            if (convHistory.length > MAX_HISTORY_ITEMS) {
                memoryStore[sessionId] = convHistory.slice(-MAX_HISTORY_ITEMS);
            }

            return res.status(200).json({ success: true, result });
        } catch (error) {
            return res.status(500).json({
                message: "Failed to send the chat",
                error: error instanceof Error ? error.message : "Unknown Error",
            });
        }
    }
}