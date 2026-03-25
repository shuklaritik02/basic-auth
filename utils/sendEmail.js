import nodemailer from "nodemailer";

export const sendVerificationEmail = async (email, token) => {

 const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: process.env.MAILTRAP_PORT,
  auth: {
   user: process.env.MAILTRAP_USER,
   pass: process.env.MAILTRAP_PASS
  }
 });

 const verifyLink = `http://localhost:8080/api/v1/users/verify-email?token=${token}`;

 await transporter.sendMail({
  from: '"Auth App" <no-reply@test.com>',
  to: email,
  subject: "Verify your email",
  html: `
   <h2>Email Verification</h2>
   <p>Click below to verify</p>
   <a href="${verifyLink}">Verify Email</a>
  `
 });

};