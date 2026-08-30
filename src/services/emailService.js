import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for 587
    auth: {
      user: process.env.SMTP_USER || 'amareswarnayak02@gmail.com',
      pass: process.env.SMTP_PASSWORD || 'rfvu patp mohw omlh',
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

export const sendOTPEmail = async (email, otp, purpose = 'Verification') => {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"FlashNow Quick-Commerce" <${process.env.SMTP_USER || 'amareswarnayak02@gmail.com'}>`,
      to: email,
      subject: `FlashNow — Your ${purpose} OTP Code is ${otp}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #4f46e5; margin: 0; font-size: 24px;">FlashNow</h1>
            <p style="color: #6b7280; font-size: 14px; margin-top: 4px;">Quick-Commerce 10-Minute Delivery</p>
          </div>
          <div style="padding: 20px; background-color: #f9fafb; border-radius: 8px; text-align: center;">
            <p style="font-size: 14px; color: #374151; margin-bottom: 8px;">Use the following One-Time Password to complete your ${purpose}:</p>
            <h2 style="font-size: 36px; color: #4f46e5; letter-spacing: 6px; margin: 16px 0; font-weight: bold;">${otp}</h2>
            <p style="font-size: 12px; color: #9ca3af;">This code expires in 10 minutes. Do not share it with anyone.</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Sent OTP email to ${email}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[Email Service Error] Failed to send email to ${email}:`, error.message);
    return false;
  }
};
