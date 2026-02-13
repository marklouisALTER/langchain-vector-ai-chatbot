import type { Request, Response } from "express";
import { vectorService } from "./vector.service.js";

export const vectorDbController = {
    async saveDataToVectorDB(req: Request, res: Response) {
        try{
            const result = await vectorService.saveDataToDb();

            return res.status(200).json({
                message: "Vector data saved successfully",
                ...result
            })

        }catch(error){
            return res.status(500).json({
                message: "Failed to save vector data",
                error: error instanceof Error ? error.message : "Unknown Error"
            })
        }
    }
}