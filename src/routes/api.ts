import { Router, type IRouter, type Request, type Response } from 'express';
import chatRoutes from '../features/chat/chat.route.js';
import vectorRoutes from '../features/vector/vector.route.js';
const router: IRouter = Router();
 
router.use('/chat', chatRoutes);
router.use('/vector', vectorRoutes);

export default router;