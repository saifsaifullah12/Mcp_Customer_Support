import { transporter } from "./mail_helper.js";
import dotenv from "dotenv";

dotenv.config();

async function testMail() {
  try {
    console.log("Testing mail transporter...");
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: "saifsaifullah1283@gmail.com",
      subject: "Direct Test",
      text: "This is a direct test",
    });
    console.log("✅ Email sent!");
  } catch (error) {
    console.error("❌ Failed:", error);
  }
}

testMail();