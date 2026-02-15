import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendTwoFactorEmail = async (email, code) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[DEV MODE] Email not configured. 2FA Code for ${email}: ${code}`);
        return;
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your 2FA Login Code',
        text: `Your verification code is: ${code}\n\nIt expires in 10 minutes.`,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`2FA code sent to ${email}`);
    } catch (error) {
        console.error('Error sending email:', error);
        // Fallback for dev: always log code
        console.log(`[FALLBACK] 2FA Code for ${email}: ${code}`);
    }
};
