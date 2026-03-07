import Router, { type IRouter } from "express";
import { chatController } from "./chat.controller.js";
import { chatRateLimit } from "../../lib/chatRateLimit.js";

const router:IRouter = Router();

router.post('/',chatRateLimit, chatController.sendChat);

export default router;