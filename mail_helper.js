import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
});

transporter.verify(function (error, success) {
  if (error) {
    console.error("❌ Mail transporter verification failed:", error.message);
  } else {
    console.error("✅ Mail transporter is ready");
  }
});