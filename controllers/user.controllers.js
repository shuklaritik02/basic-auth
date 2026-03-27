import User from "../models/user.model.js";
import crypto from "crypto";
import JWT from "jsonwebtoken";

// 📩 Email utilities
import { sendVerificationEmail } from "../utils/emails/sendVerificationMail.js";
import { sendResetPasswordEmail } from "../utils/emails/sendResetPasswordEmail.js";

//////////////////////////////////////////////////////////
// 🧠 SIGNUP CONTROLLER
//////////////////////////////////////////////////////////

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1️⃣ Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // 2️⃣ Generate email verification token (plain)
    const token = crypto.randomBytes(32).toString("hex");

    // 3️⃣ Create user
    const user = await User.create({
      name,
      email,
      password,
      verificationToken: token,
    });

    // 4️⃣ Send verification email
    await sendVerificationEmail(user.email, token);

    res.status(201).json({
      success: true,
      message: "Signup successful. Please verify email",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 📧 EMAIL VERIFICATION
//////////////////////////////////////////////////////////

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    // 1️⃣ Find user by verification token
    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid token",
      });
    }

    // 2️⃣ Mark user verified
    user.isVerified = true;
    user.verificationToken = undefined;

    await user.save();

    res.json({
      success: true,
      message: "Email verified successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 🔑 LOGIN CONTROLLER
//////////////////////////////////////////////////////////

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Find user + include password
    const user = await User.findOne({ email }).select("+password");

    // 2️⃣ Check user exists
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3️⃣ Check email verified
    if (!user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email",
      });
    }

    // 4️⃣ Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 5️⃣ Generate JWT token
    const token = JWT.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 6️⃣ Send token in cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    }).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 👤 GET USER PROFILE
//////////////////////////////////////////////////////////

export const getUserProfile = async (req, res) => {
  try {
    // ❗ FIX: User (capital U)
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User profile fetched",
      user,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 🚪 LOGOUT
//////////////////////////////////////////////////////////

export const logout = async (req, res) => {
  try {
    res.cookie("token", "", { expires: new Date(0) });

    res.json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 🔐 FORGOT PASSWORD
//////////////////////////////////////////////////////////

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // 1️⃣ Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    // 2️⃣ Generate token (plain)
    const resetToken = crypto.randomBytes(32).toString("hex");

    // ❗ IMPORTANT: hash token before saving
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour

    await user.save();

    // 3️⃣ Send email with plain token
    await sendResetPasswordEmail(user.email, resetToken);

    res.json({
      success: true,
      message: "Reset link sent to email",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// 🔄 RESET PASSWORD
//////////////////////////////////////////////////////////

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confPassword } = req.body;

    // 1️⃣ Validate inputs
    if (!password || !confPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields required",
      });
    }

    if (password !== confPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // 2️⃣ Hash incoming token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 3️⃣ Find user
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    // 4️⃣ Update password (auto hash in model)
    user.password = password;

    // 5️⃣ Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({
      success: true,
      message: "Password reset successful",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};