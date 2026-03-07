import { Router, type Response, type Request, type IRouter } from "express"
import { vectorDbController } from "./vector.controller.js";
import { requiredAdminKey } from "../../lib/requiredAdminKey.js";

const router:IRouter = Router();

router.post('/',requiredAdminKey, vectorDbController.saveDataToVectorDB);

export default router;