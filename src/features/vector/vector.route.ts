import { Router, type Response, type Request, type IRouter } from "express"
import { vectorDbController } from "./vector.controller.js";

const router:IRouter = Router();

router.post('/', vectorDbController.saveDataToVectorDB);

export default router;