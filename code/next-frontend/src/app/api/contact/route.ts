import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { name, email, subject, message } = data;

    if (!name || !email || !message) {
      return NextResponse.json(
        { message: 'Vui lòng điền đầy đủ thông tin bắt buộc.' },
        { status: 400 }
      );
    }

    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_PASS; // App Password

    if (!gmailUser || !gmailPass) {
      console.warn('SMTP Credentials (GMAIL_USER, GMAIL_PASS) are not set in .env.');
      console.log('Form data received:', data);
      return NextResponse.json(
        { message: 'Đã nhận yêu cầu (Chế độ mô phỏng vì chưa cấu hình SMTP).' },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const mailOptions = {
      from: `"${name}" <${gmailUser}>`,
      replyTo: email,
      to: 'hoangduydc2222@gmail.com', // Explicitly to the user's email
      subject: `[DShop Liên hệ] ${subject || 'Yêu cầu hỗ trợ'} - từ ${name}`,
      text: `
      Họ và tên: ${name}
      Email: ${email}
      Chủ đề: ${subject || 'Không có'}
      
      Tin nhắn:
      ${message}
      `,
      html: `
      <h3>Có một yêu cầu liên hệ mới từ website DShop</h3>
      <p><strong>Họ và tên:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Chủ đề:</strong> ${subject || 'Không có'}</p>
      <br/>
      <p><strong>Tin nhắn:</strong></p>
      <p>${message.replace(/\n/g, '<br/>')}</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: 'Gửi email thành công.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Lỗi khi gửi email:', error);
    return NextResponse.json(
      { message: 'Đã xảy ra lỗi khi gửi email.' },
      { status: 500 }
    );
  }
}
