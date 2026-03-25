import User from "../models/user.model.js";
import crypto from "crypto";
import JWT from "jsonwebtoken";
import bcrypt from "bcryptjs";

// 🧠 Import email utility


import { sendVerificationEmail  } from "../utils/sendVerificationMail.js";
import { sendResetPasswordEmail } from "../utils/sendResetPasswordEmail.js";

// 🧠 Signup controller
export const signup = async (req, res) => {

     console.log("Signup API hit");

 try {

  const { name, email, password } = req.body;

  // check user exist
  const existingUser = await User.findOne({ email });

  if (existingUser) {
   return res.status(400).json({
    success: false,
    message: "User already exists"
   });
  }

  

// generate verification token
  const token = crypto.randomBytes(32).toString("hex");
  console.log("Generated token:", token);

  const user = await User.create({
   name,
   email,
   password,
   verificationToken : token
  });

    
  
  

    // send verification email
    await sendVerificationEmail(user.email, token);

  res.status(201).json({
   success: true,
   message: "Signup successful. Please verify email",
   user
  });

 } catch (error) {

  res.status(500).json({
   success: false,
   message: error.message
  });

 }

};

// 🧠 Email verification controller

export const verifyEmail = async (req, res) => {

 try {

  const { token } = req.query;

  const user = await User.findOne({
   verificationToken: token
  });

  if (!user) {
   return res.status(400).json({
    success: false,
    message: "Invalid token"
   });
  }

  user.isVerified = true;
  user.verificationToken = undefined;

  await user.save();

  res.json({
   success: true,
   message: "Email verified successfully"
  });

 } catch (error) {

  res.status(500).json({
   success: false,
   message: error.message
  });

 }

};

// 🧠 Login controller

export const login = async (req , res) => {
  console.log("Login API hit");   // debug

  try {

    // 1. email and password get from req.body
    // 2. email se user find in DB
    // 3. if user not found - error
    // 4. if user found - password match check
    // 5. if password not match - error
    // 6. if password match - JWT token generate and send to frontend 
    // 7. frontend JWT token ko cookie me store karega (HTTP only cookie)
    
    const {email , password} = req.body;
const user =  await User.findOne({email}).select("+password");

// email or password invalid
if (!user) {
  return res.status(400).jason({
    success : false,
    message : "Invalid email or password"
  })
}
const isMatch = await user.comparePassword(password);

// email verified check
if (!user.isVerified) {
  return res.status(400).json({
    success: false,
    message : "Please verify your email before login"
  })    
}


console.log("Password match:", isMatch);
if (!isMatch) {
  return res.status(400).json({
    success: false,
    message : "Invalid email or password"
  })    
}

// JWT token generate

const jwtToken = JWT.sign({id : user._id} , process.env.JWT_SECRET , {expiresIn : "7d"});

// send token in cookie
const cookieOptions = {
  httpOnly : true,
  secure : false, // development ke liye false, production me true
  sameSite : "strict",
  expires : new Date(Date.now() + 7*24*60*60*1000) // 7 days
}

res.cookie("token" , jwtToken , cookieOptions).json({
  success : true,
  message : "Login successful",
  user : {
    id : user._id,
    name : user.name,
    email : user.email,
    role : user.role
  }
})
    
    
  } catch (error) {

    res.status(500).json({
      sucess:false,
      message : error.message
    })
    
  }
}


// get user profile controller

// logic for get user profile - JWT token se user id get karna, us id se user find karna, user data return karna

export const getUserProfile = async (req, res) => {
  try {

    const user = await user.findById(req.user.id).select("-password" ) // password ko exclude karna;

    if (!user) {
      return res.status(404).jason({
        success : false,
        message : "User not found"
      })
    }

    res.status(200).json({
   success: true,
   message: "User profile fetched successfully",
   user
  });
    
  } catch (error) {

    res.status(500).json({
      success : false,
      message : error.message
    })  
    
  }
}

export const logout = async (req, res) => {
  try {

    res.cookie("token", "", {});
    res.status(200).json({
      success: true,
      message: "logout successful"
    })
    
  } catch (error) {

    res.status(500).json({
      success : false,
      message : error.message
    })
    
  }
}

export const forgotPassword = async (req , res) => {
  try {

    // 1. email get from req.body
    // 2. email se user find in DB
    // 3. if user not found - error
    // 4. if user found - generate reset token and save to DB
    // 5. send reset password email to user with reset token

    //  email get from req.body
    const {email} = req.body;

    // database se user find karna
    const user = await User.findOne({email});


    // if user not found - error

    if (!user) {
      return res.status(400).json({
        success : false,
        message : "User not found with this email"
      })
    }

    // if user found - generate random reset token and save to DB

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 60*60*1000; // 1 hour
    
  } catch (error) {
    res.status(500).json({
      success : false,
      message : error.message
    })
    
  }

  // send reset password email to user with reset token

  
}



