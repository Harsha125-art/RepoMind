import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async(req,res)=>{

    try{

        const {name,email,password}=req.body;

        const exists=await User.findOne({email});

        if(exists)
            return res.status(400).json({
                success:false,
                message:"User already exists"
            });

        const hash=await bcrypt.hash(password,10);

        const user=await User.create({
            name,
            email,
            password:hash
        });

        res.json({
            success:true,
            user
        });

        res.cookie("jwt", token, {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

    }catch(err){
        res.status(500).json(err);
    }

}


export const login=async(req,res)=>{

    const {email,password}=req.body;

    const user=await User.findOne({email});

    if(!user)
        return res.status(404).json({
            success:false
        });

    const ok=await bcrypt.compare(password,user.password);

    if(!ok)
        return res.status(401).json({
            success:false
        });

    const token=jwt.sign(
        {
            id:user._id
        },
        process.env.JWT_SECRET,
        {
            expiresIn:"7d"
        }
    );
    res.cookie("jwt", token, {
  httpOnly: true,
  secure: false,       // true in production (HTTPS)
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

    res.json({
        success:true,
        
        user
    });

}

// auth.controller.js



export const checkAuth = async (req, res) => {
    try {
        const token = req.cookies.jwt;

        if (!token) {
            return res.status(401).json({
                success: false,
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
            });
        }

        res.json({
            success: true,
            user,
        });
    } catch (err) {
        res.status(401).json({
            success: false,
        });
    }
};

export const logout = async (req, res) => {

    res.cookie("jwt", "", {
        httpOnly: true,
        expires: new Date(0),
    });

    res.json({
        success: true,
        message: "Logged out successfully",
    });

};