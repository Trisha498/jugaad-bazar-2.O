
import nodemailer from "nodemailer";

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASSWORD,
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    throw new Error("Email SMTP configuration is missing.");
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });

  return transporter;
};

const sendEmail = async ({
  to,
  subject,
  html,
  text,
}) => {
  if (!to || !subject) {
    throw new Error("Email recipient and subject are required.");
  }

  const mailer = getTransporter();

  return mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
    text,
  });
};

export const sendWelcomeEmail = async ({
  name,
  email,
}) => {
  return sendEmail({
    to: email,
    subject: "Welcome to Jugaad Bazar!",
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px;color:#242424">
        <h2>Welcome to Jugaad Bazar, ${name}!</h2>
        <p>Your student marketplace account has been created.</p>
        <p>Discover, buy, sell and exchange college essentials.</p>
        <p>Happy shopping!</p>
        <strong>Team Jugaad Bazar</strong>
      </div>
    `,
    text: `Welcome to Jugaad Bazar, ${name}! Your account has been created.`,
  });
};

export const sendPasswordResetEmail = async ({
  email,
  resetUrl,
}) => {
  if (!resetUrl) {
    throw new Error("Password reset URL is required.");
  }

  return sendEmail({
    to: email,
    subject: "Reset your Jugaad Bazar password",
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px;color:#242424">
        <h2>Password Reset</h2>
        <p>We received a request to reset your password.</p>
        <p>
          <a href="${resetUrl}"
             style="background:#f07824;color:white;padding:12px 20px;text-decoration:none;border-radius:6px">
            Reset Password
          </a>
        </p>
        <p>If you did not request this, ignore this email.</p>
      </div>
    `,
    text: `Reset your password using this link: ${resetUrl}`,
  });
};

export const sendVerificationEmail = async ({
  email,
  name,
  status,
  reason = "",
}) => {
  const approved = status === "verified";

  return sendEmail({
    to: email,
    subject: approved
      ? "Your student verification is approved"
      : "Your student verification update",
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px;color:#242424">
        <h2>Hi ${name || "Student"},</h2>
        <p>
          Your college verification status is:
          <strong>${approved ? "Verified" : "Rejected"}</strong>
        </p>
        ${reason ? `<p>Reason: ${reason}</p>` : ""}
        <p>Team Jugaad Bazar</p>
      </div>
    `,
    text: `Your college verification status is ${status}. ${reason}`,
  });
};

export default {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
};
