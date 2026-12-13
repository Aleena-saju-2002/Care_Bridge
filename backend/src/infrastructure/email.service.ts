import nodemailer, { Transporter } from 'nodemailer';
import { IEmailService } from '../interfaces/ports';
import { AccountType, OtpPurpose } from '../constants/enums';

export default class NodemailerEmailService implements IEmailService {
  private readonly _transporter: Transporter;

  constructor(private readonly _user: string, pass: string) {
    this._transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: _user, pass } });
  }

  async sendOtp(to: string, otp: string, purpose: OtpPurpose, type: AccountType, expiryMinutes: number): Promise<void> {
    const who = type === AccountType.HOSPITAL ? 'Hospital ' : '';
    const subject =
      purpose === OtpPurpose.REGISTRATION
        ? `CareBridge ${who}Email Verification`
        : `CareBridge ${who}Password Reset`;

    await this._transporter.sendMail({
      from: `"CareBridge" <${this._user}>`,
      to,
      subject,
      text: `Your CareBridge OTP is ${otp}. It expires in ${expiryMinutes} minutes. Never share this code.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:20px">
        <h2 style="color:#16a34a">CareBridge</h2>
        <p>Your verification code is:</p>
        <h1 style="letter-spacing:6px">${otp}</h1>
        <p>This code expires in ${expiryMinutes} minutes. Never share it with anyone.</p></div>`,
    });
  }
}