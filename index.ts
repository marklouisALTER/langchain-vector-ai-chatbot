import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import apiRoutes from "./src/routes/api.js";
dotenv.config();
const app = express();
app.use(express.json());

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