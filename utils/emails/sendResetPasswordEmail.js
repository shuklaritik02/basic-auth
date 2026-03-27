import { transporter } from "./mailTranspoter.js";

export const sendResetPasswordEmail = async (email, token) => {
    
const resetLink = `http://localhost:8080/api/v1/users/reset-password?token=${token}`;

  await transporter.sendMail({
    from: "Auth App",
    to: email,
    subject: "Reset Your Password",
    html: `
      <h2>Password Reset</h2>
      <p>Click the link below to reset password</p>
      <a href="${resetLink}">Reset Password</a>
    `
  });

};