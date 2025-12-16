import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabbitmq.js";
import TryCache from "../config/TryCatch.js"
import { redisClient } from "../index.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import { User } from "../model/User.js";

export const loginUser=TryCache(async(req,res)=>{
    const{email}=req.body;

    const rateLimitkey = `otp:ratelimit:${email}`;
    const rateLimit = await redisClient.get(rateLimitkey);
    if(rateLimit){
        return res.status(429).json({message:"Too many requests. Please try again later."});
    }
    const otp =Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = `otp:${email}`;

    await redisClient.set(rateLimitkey,"true",{EX:60}); // Set rate limit for 1 minute
    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    };
    await redisClient.set(otpKey,otp,{EX:300}); // OTP valid for 5 minutes
    await publishToQueue("send-otp",message);
    res.status(200).json({message:"OTP sent to your email"});
});

export const verifyUser=TryCache(async(req,res)=>{ 
    const{email,otp:enteredOtp}=req.body;

    if(!email || !enteredOtp){
        return res.status(400).json({message:"Email and OTP are required"});
    }

    const otpKey = `otp:${email}`;
    const storedOtp = await redisClient.get(otpKey);

    if(!storedOtp || storedOtp !== enteredOtp){
        return res.status(400).json({message:"Invalid or expired OTP"});
    }

    await redisClient.del(otpKey);

    let user = await User.findOne({email});

    if(!user){
        const name = email.substring(0, email.lastIndexOf('@'));
        user = new User({name,email});
        await user.save();
    }

    const token = generateToken(user);

    res.json({message : "User verified successfully", user, token});
});

export const myProfile = TryCache(async(req: AuthenticatedRequest, res) => {
    console.log("inside myprofile");
    const user = req.user;
    console.log(req.user? "user found" : "user not found");
    res.json(user);
});

export const updateName = TryCache(async(req: AuthenticatedRequest, res) => {
    const user = await User.findById(req.user?._id);
    const { name } = req.body;

    if(!user){
        res.status(404).json({ message: "User not found" });
        return;
    }

    user.name = req.body.name;

    await user.save();

    const token = generateToken(user);

    res.json({ message: "Name updated successfully", user, token });
});

export const getAllUsers = TryCache(async (req: AuthenticatedRequest, res) => {
  const users = await User.find();

  res.json(users);
});

export const getAUser = TryCache(async (req, res) => {
  const user = await User.findById(req.params.id);
  res.json(user);
});
