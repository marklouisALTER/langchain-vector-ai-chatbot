import Router, { type IRouter } from "express";
import { chatController } from "./chat.controller.js";

const router:IRouter = Router();

router.post('/', chatController.sendChat);

export default router;