import express from "express";

// 
import { isLoggedIn } from "../middleware/userauth.js";

// controllers 
import { signup, verifyEmail, login, getUserProfile, logout } from "../controllers/user.controllers.js";



const router = express.Router();

router.post("/signup", signup);
router.get("/verify-email", verifyEmail);
router.post("/login", login);
router.get("/profile", isLoggedIn, getUserProfile);
router.get("/logout", isLoggedIn, logout);

export default router;