import nodemailer from "nodemailer";
import { config } from "../config/env.js";

let cachedTransporter = null;

export function isEmailDeliveryConfigured() {
  const host = (config.smtp?.host || "").trim();
  const user = (config.smtp?.user || "").trim();
  const pass = (config.smtp?.pass || "").trim();

  if (!host || !user || !pass) return false;
  if (host.includes("<") || user.includes("<") || pass.includes("<")) return false;
  if (host === "smtp.example.com") return false;
  return true;
}

function getTransporter() {
  if (!isEmailDeliveryConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass
      }
    });
  }
  return cachedTransporter;
}

export async function sendVerificationEmail({ to, name, verificationUrl, expiresHours = 24 }) {
  if (!isEmailDeliveryConfigured()) {
    console.warn("[EMAIL SERVICE] SMTP provider is not configured. Verification email was not sent.");
    return {
      sent: false,
      configured: false,
      error: "Email delivery service is not configured. Verification emails cannot be sent until SMTP credentials are configured."
    };
  }

  try {
    const transporter = getTransporter();
    const safeName = (name || "Member").replace(/[<>]/g, "");
    const fromAddress = config.smtp.from || config.smtp.user;

    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject: "Verify your CRAFTIQUE account",
      text:
        `Hello ${safeName},\n\n` +
        `Please verify your email address to activate your CRAFTIQUE account:\n\n` +
        `${verificationUrl}\n\n` +
        `This verification link expires in ${expiresHours} hours and can only be used once.\n\n` +
        `If you did not create a CRAFTIQUE account, you can safely ignore this email.`,
      html:
        `<div style="font-family:Inter,Arial,sans-serif;background:#121518;color:#f1ede5;padding:32px;">` +
        `<div style="max-width:520px;margin:0 auto;background:#171b20;border:1px solid #2e343d;border-radius:16px;padding:28px;">` +
        `<p style="color:#c8a46a;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;">CRAFTIQUE ACCOUNT VERIFICATION</p>` +
        `<h2 style="margin:0 0 16px;font-weight:500;">Verify your email address</h2>` +
        `<p style="color:#c4c0b8;font-size:14px;line-height:1.6;">Hello ${safeName}, please confirm ownership of this email address to activate your CRAFTIQUE workspace.</p>` +
        `<p style="margin:24px 0;"><a href="${verificationUrl}" style="display:inline-block;background:#c8a46a;color:#121518;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;font-size:13px;">Verify Email Address</a></p>` +
        `<p style="color:#a9a7a1;font-size:12px;line-height:1.5;">This link expires in ${expiresHours} hours and can only be used once. If you did not request this account, please ignore this email.</p>` +
        `</div></div>`
    });

    return {
      sent: true,
      configured: true,
      messageId: info.messageId || null
    };
  } catch (err) {
    console.error(`[EMAIL SERVICE ERROR] Failed to deliver verification email: ${err.message}`);
    return {
      sent: false,
      configured: true,
      error: "Unable to deliver verification email right now. Please try resending shortly."
    };
  }
}
