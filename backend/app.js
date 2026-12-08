import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import userRoute from "./routes/userRoute.js";


dotenv.config({});

const app = express();

import dbConnection from "./database/db.js";
dbConnection();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());


app.use(cors({
    origin: "*",
    credentials: true
}))

app.use('/api/v1',userRoute);



export default app;
