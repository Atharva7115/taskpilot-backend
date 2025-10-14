import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createToken } from "../utils/token-manager.js";

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

 export const userSignup = async(req ,res) => {
    const { name, email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if(existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashedPassword =  await bcrypt.hash(password, 10);
        const newUser = new User({name, email, password : hashedPassword , workspace: []});
        newUser.save() ;
        return res.status(201).json({ message: "User created successfully" ,id : newUser._id.toString() });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const userLogin =  async (req,res) => {
    const {email,password} = req.body;
    try {
        const user = await User.findOne({email});
        if(!user) {
            return res.status(400).json({ message: "User does not exist" });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const token  = createToken(user._id.toString(), user.email, "7d");
        const expires = new Date(Date.now());
        expires.setDate(expires.getDate() + 7); // Set expiration to 7 days from now
        res.cookie("AuthToken" ,token , {
            path : "/",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
            expires ,
            httpOnly : true,
            signed : true ,
        })
        return res.status(200).json({ message: "OK", name: user.name, email: user.email ,token });
    } catch(error) {
        return res.status(500).json({ message: "Internal server error" });
    }
    

}

// @route   POST /auth/logout
export const userLogout = async (req, res) => {
  try {
    res.clearCookie("AuthToken", {
      httpOnly: true,
      path: "/",
      signed: true,
    });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
