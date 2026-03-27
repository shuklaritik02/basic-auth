import { transporter } from "./mailTranspoter.js";

export const sendVerificationEmail = async (email, token) => {

   const verifyLink = `http://localhost:8080/api/v1/users/verify-email?token=${token}`;

  await transporter.sendMail({
    from: "Auth App",
    to: email,
    subject: "Verify Your Email",
    html: `
      <h2>Email Verification</h2>
      <p>Click below link to verify your email</p>
      <a href="${verifyLink}">Verify Email</a>
    `
  });

};