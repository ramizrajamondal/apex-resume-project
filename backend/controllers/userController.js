import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import sendOtp from "../utils/sendOtp.js";
import jwt from "jsonwebtoken";
import { analyzeResume, getJobs } from "../utils/analyzeResume.js";
import resumeAnalysisModel from "../models/resumeAnalysisModel.js";
import fs from "fs/promises"
import { PDFParse } from "pdf-parse"
import trandingJobsModel from "../models/trandingJobModel.js";


export const register = async (req, res) => {
   try {
      const { username, email, password } = req.body;
      if (!username || !email || !password) {
         return res.status(401).json({ message: "all the fields are required" });
      }
      const isUserExist = await userModel.findOne({
         email,
         isVerified: true
      })
      if (isUserExist) {
         return res.status(401).json({ message: "user with this email is already registred" });
      }
      const registrationAttemd = await userModel.find({ email, accountVarified: false });
      if (registrationAttemd.length > 3) {
         await userModel.findByIdAndDelete(registrationAttemd._id);
         return res.status(401).json({ message: "try again later" })
      }
      const solt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, solt);
      let verificationCode = "";
      for (let i = 1; i <= 6; i++) {
         let num = Math.floor(Math.random() * 10);
         verificationCode += num;
      }
      const verificationExpiry = Date.now() + 10 * 60 * 1000;
      const user = await userModel.create({
         userName: username,
         email,
         password: hashPassword,
         verificationCode: verificationCode,
         verificationExpiry: verificationExpiry,
      })
      if (!user) {
         return res.status(501).json({ message: "user is not created" });
      }
      await sendOtp(user.verificationCode, user.email);
      return res.status(201).json({ user, message: "user created sucessfully" });
   }
   catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

export const otpVerification = async (req, res) => {
   try {
      const { otp } = req.body;
      if (!otp) {
         return res.status(401).json({ message: "pelase enter your otp" });
      }
      const user = await userModel.findOne({
         verificationCode: otp,
      })
      if (!user) return res.status(401).json({ message: "otp is invalid" });
      if (user.verificationExpiry < Date.now()) {
         await userModel.findOneAndDelete({ verificationCode: otp });
         return res.status(401).json({ message: "otp is expired or invalid please create a new account" });
      }
      user.isVerified = true;
      user.verificationCode = undefined;
      user.verificationExpiry = undefined;
      await user.save();
      return res.status(200).json({ user, message: "otp is valid" });
   }
   catch (error) {
      return res.status(501).json({ message: error.message });
   }
}

export const login = async (req, res) => {
   try {
      const { email, password } = req.body;
      if (!email || !password) {
         return res.status(401).json({ message: "email or password is invalid" });
      }
      const existedUser = await userModel.findOne({ email })
      if (!existedUser) {
         return res.status(401).json({ message: "please register fast" });
      }
      const isPasswordTrue = await bcrypt.compare(password, existedUser.password);
      if (!isPasswordTrue) {
         return res.status(401).json({ message: "email or password is invalid" });
      }
      const authtoken = await jwt.sign(
         { id: existedUser._id },
         process.env.ACESS_TOKEN_SECRET,
      )
      if (!authtoken) {
         return res.status(501).json({ message: "token missmatched" });
      }
      return res.status(200).json({ existedUser, authtoken, message: "user login sucessfull" });
   }
   catch (error) {
      return res.status(501).json({ message: error.message });
   }
}


export const getResumeScore = async (req, res) => {
   try {
      const { jobDescription, userId } = req.body;
      const file = req.file;
      if (!jobDescription || !userId) {
         return res.json({ success: false, message: 'need job description or userId' });
      }
      if (!file) {
         return res.json({ success: false, message: 'upload resume' })
      }

      const path = file.path;
      const fileOriginalName = file.originalname;

      const alreadyExistResponse = await resumeAnalysisModel.find({
         fileName: fileOriginalName,
         jobDescription: jobDescription
      });

      if (alreadyExistResponse) {
         return res.json({
            success: true,
            resumeResponse: alreadyExistResponse,
            message: 'Your resume analysis is here'
         });
      }
      const buffer = await fs.readFile(path);
      const pdfParse = new PDFParse({ data: buffer });

      const text = await pdfParse.getText();

      const resumeText = text.text;

      const cleanText = resumeText.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "")
         .replace(/(?:\+91[\s-]?)?[6-9]\d{9}/g, "");

      const analyzeResumeResult = await analyzeResume(jobDescription, cleanText);

      if (!analyzeResumeResult) {
         return res.json({ success: false, message: 'Our AI is not working please try after some time' })
      }

      if (analyzeResumeResult.message) {
         msg = analyzeResumeResult.message;
         msg = msg + 'please try after some time'
         return res.json({ success: false, message: msg });
      }

      const result = JSON.parse(analyzeResumeResult);

      const matchScore = result.matchScore;
      const missingSkills = result.missingSkills;
      const suggestion = result.suggestion;

      const resumeResponse = await resumeAnalysisModel.create({
         userId,
         matchScore,
         jobDescription,
         missingSkills,
         suggestions: suggestion,
         fileName: fileOriginalName
      });

      if (!resumeResponse) {
         return res.json({ success: false, message: 'can not getting resume response' });
      }
      return res.json({ success: true, resumeResponse, message: 'Your resume analysis is here' })
   }
   catch (error) {
      console.log(error);
      return res.status(501).json({ message: error.message });
   }

}

export const getPreviousResponse = async (req, res) => {
   try {
      const { userId } = req.body;
      if (!userId) {
         return res.json({ success: false, message: 'please login first' });
      }
      const previousActivities = await resumeAnalysisModel.find({ userId })
         .select('jobDescription matchScore missingSkills suggestions fileName')
         .sort({ createdAt: -1 });
      if (!previousActivities) {
         return res.json({ success: false, message: 'No Activity Found' });
      };

      return res.json({ success: true, previousActivities });

   }
   catch (error) {
      return res.json({ success: false, message: error.message });
   }
}

export const getTrandingJobs = async (req, res) => {
   try {
      const { userId } = req.body;
      if (!userId) {
         return res.json({ success: false, message: 'please login first' });
      }
      const cachedTrandigJobs = await trandingJobsModel.findOne({ market: 'India' });
      if (cachedTrandigJobs) {
         const age = Date.now() - cachedTrandigJobs.validity.getTime();
         if (age < 24 * 60 * 60 * 1000) {
            return res.json({ success: true, jobs:cachedTrandigJobs.jobs, message: 'Fetched Tradnig Jobs' });
         }
      }
      const trandingJobs = await getJobs();
      if (trandingJobs.message) {
         return res.json({ success: false, message: trandingJobs.message });
      }
      const result = JSON.parse(trandingJobs);

      await trandingJobsModel.findOneAndUpdate(
         { market: 'India' },
         { jobs: result.jobs, validity: new Date() },
         { upsert: true, new: true }
      )
      
      return res.json({ success: true, jobs:result.jobs, message:'Fetched Tradnig Jobs' });
   }
   catch (error) {
      return res.json({ success: false, message: error.message });
   }
}