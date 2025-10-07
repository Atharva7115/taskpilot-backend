import { Router } from "express";

import { getAllUsers ,userLogin,userSignup ,userLogout } from "../controllers/AuthControllers.js";
import { loginValidator, signupValidator, validate } from "../utils/validators.js";
import { protect } from "../utils/token-manager.js";
const authRouter = Router();
authRouter.get("/allUsers",getAllUsers) 
authRouter.post("/signup",validate(signupValidator), userSignup )
authRouter.post("/login",validate(loginValidator) ,userLogin )
authRouter.post("/logout", userLogout); 
authRouter.get("/auth-status", protect,(req, res) => {
  try {
    const user = req.user; // You’ll need middleware to decode token and set `req.user`
    if (!user) return res.status(401).json({ message: "Not logged in" });

    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


export default authRouter;