import express from "express";
import upload from "../middleware/multer.js";
import {register, otpVerification, login, 
    getResumeScore,getPreviousResponse,
    getTrandingJobs
} 
from "../controllers/userController.js"
import authMiddleware from "../middleware/authMiddleware.js";

const route = express.Router();

route.post('/register',register);
route.post('/verify-email',otpVerification);
route.post('/login',login);
route.post('/analyze-resume',upload.single('file'),authMiddleware,getResumeScore);
route.get('/previous-activities',authMiddleware,getPreviousResponse);
route.get('/tranding-jobs', authMiddleware, getTrandingJobs);

export default route;