import { Router } from "express";
const userRouter = Router();
import { protect } from "../utils/token-manager.js";
import { getAllUsers, getUserProfile, updateUserProfile } from "../controllers/userControllers.js";

userRouter.get("/profile", protect,getUserProfile) ;
userRouter.put("/profile", protect,updateUserProfile) ;
userRouter.get("/" , protect,getAllUsers) ;

export default userRouter;
