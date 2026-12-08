import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";

const authMiddleware = async (req,res,next) => {
    try {
       const {authtoken} = req.headers;
       
       if(!authtoken){
        return res.status(401).json({message:'please login first'});
       }

       const decodeToken = jwt.verify(authtoken,process.env.ACESS_TOKEN_SECRET);

       if(!decodeToken){
        return res.status(401).json({message:'token is not verified or invalid'});
       }

       const validUser = await userModel.findById(decodeToken.id);

       if(!validUser){
        return res.json({message: 'not validUser'});
       }

       req.body = {
        ...req.body,
        userId: validUser._id
       }

       next()
    } 
    catch (error) {
        return res.status(501).json({message: error.message})
    }
}

export default authMiddleware;