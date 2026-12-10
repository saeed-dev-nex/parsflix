import nodemailer from 'nodemailer';
import 'dotenv/config';
import { activeCodeEmailTemplate } from '../../utils/activeCodeEmailTemplate.js';
import logger from '../../utils/logger.js';

// Transport is configured from the SMTP_* variables documented in
// .env.example. (This used to read EMAIL_HOST/EMAIL_USER/... — names that
// appear nowhere in .env.example — and hardcode service: 'Gmail', so a
// deployment configured exactly per the docs silently fell back to Gmail
// defaults / the dev simulator and production mail never worked.)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * @param {string} to - Email address of the recipient
 * @param {string} subject - Subject of the email
 * @param {string} html - HTML content of the email
 */

// Elastic Email HTTPS API (v4). Preferred where outbound SMTP ports are
// blocked or reset by the network/VPN — this goes over 443 like any API.
// Set ELASTICEMAIL_API_KEY (Settings > Manage API Keys in Elastic Email)
// and EMAIL_FROM to a verified sender/domain in that account.
const ELASTICEMAIL_API_URL =
  'https://api.elasticemail.com/v4/emails/transactional';

async function sendViaElasticEmailApi({ from, to, subject, html }) {
  const response = await fetch(ELASTICEMAIL_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-ElasticEmail-ApiKey': process.env.ELASTICEMAIL_API_KEY,
    },
    body: JSON.stringify({
      Recipients: { To: [to] },
      Content: {
        From: from,
        Subject: subject,
        Body: [{ ContentType: 'HTML', Content: html }],
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      `Elastic Email API ${response.status}: ${JSON.stringify(data)}`
    );
  }
  return data;
}

export const sendEmail = async (to, subject, html) => {
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  if (process.env.ELASTICEMAIL_API_KEY) {
    try {
      const data = await sendViaElasticEmailApi({ from, to, subject, html });
      logger.debug('Email sent successfully:', data?.MessageID);
      return data;
    } catch (error) {
      logger.error('Error sending email:', error);
      throw new Error('خطا در ارسال ایمیل فعال‌سازی.');
    }
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.error(
      'Email configuration is missing. Please check your environment variables.'
    );
    if (process.env.NODE_ENV !== 'production') {
      // S3: the simulation used to print the full HTML body — which for
      // activation emails contains the plaintext OTP. Log only metadata.
      logger.debug('---------- EMAIL SIMULATION ----------');
      logger.debug(`To: ${to}`);
      logger.debug(`Subject: ${subject}`);
      logger.debug('(body withheld — it may contain secrets such as OTP codes)');
      logger.debug('---------- END EMAIL SIMULATION ----------');
      return;
    } else {
      throw new Error('Email sending is not configured for production.');
    }
  }

  const mailOptions = {
    from,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.debug('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    logger.error('Error sending email:', error);
    throw new Error('خطا در ارسال ایمیل فعال‌سازی.');
  }
};

/**
 * تابع ارسال ایمیل فعال‌سازی حساب کاربری
 * @param {string} userEmail - ایمیل کاربر
 * @param {string} activationToken - توکن فعال‌سازی
 */

export async function sendActivationEmail(userEmail, activationToken) {
  const subject = 'کد فعالسازی حساب کاربری';
  const html = activeCodeEmailTemplate(activationToken);
  await sendEmail(userEmail, subject, html);
}

/**
 * ایمیل بازیابی رمز عبور — لینک یک‌بارمصرف با انقضای یک ساعت.
 * @param {string} userEmail
 * @param {string} resetUrl - آدرس کامل صفحه بازنشانی در فرانت‌اند
 */
export async function sendPasswordResetEmail(userEmail, resetUrl) {
  const subject = 'بازیابی رمز عبور پارسفلیکس';
  const html = `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; line-height: 1.9;">
      <h2>بازیابی رمز عبور</h2>
      <p>برای بازنشانی رمز عبور خود روی دکمه زیر کلیک کنید. این لینک فقط یک ساعت معتبر است.</p>
      <p><a href="${resetUrl}" style="display:inline-block;padding:10px 22px;background:#e50914;color:#fff;border-radius:6px;text-decoration:none;">بازنشانی رمز عبور</a></p>
      <p>اگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید؛ رمز عبور شما تغییر نخواهد کرد.</p>
    </div>`;
  await sendEmail(userEmail, subject, html);
}
