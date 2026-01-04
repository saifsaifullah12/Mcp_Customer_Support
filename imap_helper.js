import Imap from "imap";
import { simpleParser } from "mailparser";
import dotenv from "dotenv";

dotenv.config();

export async function readGmailInbox(maxEmails = 50) {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: process.env.MAIL_USER,
      password: process.env.MAIL_PASS,
      host: "imap.gmail.com",
      port: 993,
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
    });

    const emails = [];

    imap.once("ready", () => {
      console.error("📬 IMAP connection ready");

      imap.openBox("INBOX", true, (err, box) => {
        if (err) {
          console.error("❌ Failed to open inbox:", err.message);
          imap.end();
          return reject(err);
        }

        const totalMessages = box.messages.total;
        console.error(`📊 Total messages in inbox: ${totalMessages}`);

        if (totalMessages === 0) {
          imap.end();
          return resolve([]);
        }

        // Calculate range to fetch the NEWEST emails
        const fetchCount = Math.min(maxEmails, totalMessages);
        const startSeq = Math.max(1, totalMessages - fetchCount + 1);
        const endSeq = totalMessages;
        const fetchRange = `${startSeq}:${endSeq}`;

        console.error(`📥 Fetching newest ${fetchCount} messages: ${fetchRange}`);

        const fetch = imap.seq.fetch(fetchRange, {
          bodies: "",
          struct: true,
        });

        fetch.on("message", (msg, seqno) => {
          console.error(`📧 Processing message #${seqno}`);

          msg.on("body", (stream) => {
            simpleParser(stream, async (err, parsed) => {
              if (err) {
                console.error(`❌ Error parsing message #${seqno}:`, err.message);
                return;
              }

              emails.push({
                seqno,
                from: parsed.from?.text || "Unknown",
                subject: parsed.subject || "(No Subject)",
                date: parsed.date || new Date(),
                textPreview: (parsed.text || parsed.html || "")
                  .substring(0, 100)
                  .replace(/\n/g, " ")
                  .trim(),
              });
            });
          });
        });

        fetch.once("error", (err) => {
          console.error("❌ Fetch error:", err.message);
          imap.end();
          reject(err);
        });

        fetch.once("end", () => {
          console.error("✅ Fetch completed");
          imap.end();
        });
      });
    });

    imap.once("error", (err) => {
      console.error("❌ IMAP connection error:", err.message);
      reject(err);
    });

    imap.once("end", () => {
      console.error("🔌 IMAP connection closed");
      // Sort emails by sequence number (newest first - highest seqno first)
      emails.sort((a, b) => b.seqno - a.seqno);
      console.error(`✅ Returning ${emails.length} emails (sorted newest first)`);
      resolve(emails);
    });

    console.error("🔗 Connecting to Gmail IMAP...");
    imap.connect();
  });
}

export function formatInboxResponse(emails, userEmail) {
  if (emails.length === 0) {
    return `📬 Inbox for ${userEmail}\n\nNo emails found in your inbox.`;
  }

  let response = `📬 Inbox for ${userEmail}\n\nRecent emails:\n`;
  response += "━".repeat(60) + "\n";

  emails.forEach((email, index) => {
    const dateStr = email.date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    response += `${index + 1}. 📧 From: ${email.from}\n`;
    response += `   Subject: ${email.subject}\n`;
    response += `   Date: ${dateStr}\n`;
    response += `   Preview: ${email.textPreview}...\n\n`;
  });

  response += "━".repeat(60) + "\n";
  response += `\nTotal: ${emails.length} messages`;

  return response;
}