import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
    });
    return transporter;
  }
  return null;
}

/**
 * Sends an email via configured SMTP, or logs the action link in development
 * so verification & password reset can be tested without an external mail server.
 */
export async function sendMail({ to, subject, text, html, previewUrl }) {
  const smtp = getTransporter();
  const from = process.env.SMTP_FROM || 'CampusConnect <noreply@campusconnect.local>';

  if (smtp) {
    await smtp.sendMail({ from, to, subject, text, html });
    return { delivered: true };
  }

  console.log('\n--- [DEV EMAIL PREVIEW] ---');
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(text);
  if (previewUrl) console.log(`Action Link: ${previewUrl}`);
  console.log('---------------------------\n');

  return { delivered: false, previewUrl };
}
