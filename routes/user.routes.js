import express from "express";

// 🔐 Middleware
import { isLoggedIn } from "../middleware/userauth.js";

// 🎯 Controllers
import {
  signup,
  verifyEmail,
  login,
  getUserProfile,
  logout,
  forgotPassword,
  resetPassword
} from "../controllers/user.controllers.js";

const router = express.Router();

//////////////////////////////////////////////////////////
// 🧾 AUTH ROUTES
//////////////////////////////////////////////////////////

// 🟢 Signup
router.post("/signup", signup);

// 🟢 Email verification
router.get("/verify-email", verifyEmail);

// 🟢 Login
router.post("/login", login);

// 🟢 Logout (protected)
router.get("/logout", isLoggedIn, logout);

//////////////////////////////////////////////////////////
// 👤 USER ROUTES
//////////////////////////////////////////////////////////

// 🟢 Get profile (protected)
router.get("/profile", isLoggedIn, getUserProfile);

//////////////////////////////////////////////////////////
// 🔐 PASSWORD RESET ROUTES
//////////////////////////////////////////////////////////

// 🟢 Forgot password (email bhejega)
router.post("/forgot-password", forgotPassword);

// 🟢 Reset password (token verify + password change)
router.post("/reset-password/:token", resetPassword);

export default router;