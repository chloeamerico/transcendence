import nodemailer from 'nodemailer';

const mailpitTransporter = nodemailer.createTransport({
    host: 'mailpit',
    port: 1025,
    secure: false
});

function getGmailTransporter() {
    if (!process.env.SMTP_USER) return null;
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'mailpit',
        port: Number(process.env.SMTP_PORT || 1025),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        }
    });
}

export async function sendGdprConfirmationMail(
    to: string,
    subject: string,
    actionLabel: string,
    confirmUrl: string) {

    const mail = {
        from: process.env.SMTP_FROM || 'AI Match <no-reply@ai-match.local>',
        to,
        subject,
        text:
            `${actionLabel}\n\n`
            + `Confirm this GDPR operation by opening this link:\n${confirmUrl}\n\n`
            + 'This link expires in 15 minutes.',
        html:
            `<p>${actionLabel}</p>`
            + `<p>Confirm this GDPR operation by opening this link:</p>`
            + `<p><a href="${confirmUrl}">${confirmUrl}</a></p>`
            + `<p>This link expires in 15 minutes.</p>`
    };

    await mailpitTransporter.sendMail(mail);

    const transporter = getGmailTransporter();
    if (transporter)
        await transporter.sendMail(mail);
}
