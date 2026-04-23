import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  async sendOtpEmail(to: string, otp: string) {
    await this.transporter.sendMail({
      from: `"Hyperlocal Mart" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Your OTP Code',
      html: `         <h2>Your OTP Code</h2>         <p>Your verification OTP is:</p>         <h1>${otp}</h1>         <p>This OTP will expire in 5 minutes.</p>
      `,
    });
  }
}
