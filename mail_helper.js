// import nodemailer from "nodemailer";
// import dotenv from "dotenv";

// dotenv.config();

// export const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.MAIL_USER,
//     pass: process.env.MAIL_PASS,
//   },
//   connectionTimeout: 10000,
//   greetingTimeout: 10000,
// });

// // ✅ Non-blocking verification - won't crash if SMTP is blocked on free tier
// transporter.verify(function (error, success) {
//   if (error) {
//     console.error("⚠️ Mail transporter verification failed:", error.message);
//     console.error("⚠️ This is expected on Render free tier - SMTP will still attempt to work");
//     console.error("⚠️ Consider upgrading to paid tier or using HTTP-based email service (SendGrid, Mailgun)");
//   } else {
//     console.error("✅ Mail transporter is ready");
//   }
// });