import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import apiRoutes from "./src/routes/api.js";
import helmet from 'helmet';
import cors from "cors";
dotenv.config();
const app = express();
app.use(helmet());
app.use(
    cors({
        origin: process.env.ALLOWED_ORIGINS,
        methods: ["GET", "POST"]
        
    })
)

app.use(express.json({ limit: "10kb" }));


app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.get('/', (req: Request, res: Response) => {
    res.json({ message: "Working bai" });
});

app.use('/api/v1/', apiRoutes);

app.listen(process.env.PORT || 3000, () => {
    console.log(`Listen on port: ${process.env.PORT || 3000}`)
})