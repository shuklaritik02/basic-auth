import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
    host : process.env.MAILTRAP_HOST,
    port : process.env.MAITRAP_PORT,
    auth : {
        user : process.env.MAILTRAP_USER,
        pass : process.env.MAILTRAP_PASS
    }
})