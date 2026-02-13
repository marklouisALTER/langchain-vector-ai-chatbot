
import type { Request, Response } from "express";
import { chatService } from "./chat.service.js";

const memoryStore: Record<string, string[]> = {};

export const chatController = {
    async sendChat(req: Request, res:Response) {
        const { question, sessionId } = req.body;  

        // check the body
        if (!question || !sessionId) {
            return res.status(400).json({
                message: "question and sessionId are required"
            });
        }

        // if no session id we make it memory
        if (!memoryStore[sessionId]) {
            memoryStore[sessionId] = [];
            }

        const convHistory = memoryStore[sessionId];

        try{

            const result = await chatService.chatBot(question, convHistory);

            return res.status(200).json({
                success: true,
                result
            })

        }catch(error){
             return res.status(500).json({
                message: "Failed to send the chat",
                error: error instanceof Error ? error.message : "Unknown Error"
            })
        }
    }
}