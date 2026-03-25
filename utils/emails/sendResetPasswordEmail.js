import { transporter } from "./mailTranspoter";

export const sendResetPasswordEmail = async (email, token) => {
    
const verifyLink = `http://localhost:8080/api/v1/users/verify-email?token=${token}`;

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