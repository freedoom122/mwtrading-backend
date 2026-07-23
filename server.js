require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

// Only allow requests from your site's origin(s). Comma-separate if you
// have more than one (e.g. GitHub Pages + a custom domain).
const allowedOrigins = (process.env.ALLOWED_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
  })
);

const PORT = process.env.PORT || 3000;

function buildTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, company, email, phone, service, message, website } = req.body || {};

    // Honeypot: a real visitor never fills this hidden field, bots often do.
    if (website) {
      return res.status(200).json({ ok: true });
    }

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Missing required fields.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ ok: false, error: 'Invalid email address.' });
    }

    const transporter = buildTransport();

    const subject = `New quote request — ${name}${company ? ' (' + company + ')' : ''}`;
    const bodyLines = [
      `Name: ${name}`,
      company ? `Company: ${company}` : null,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      service ? `Service needed: ${service}` : null,
      '',
      'Message:',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.MAIL_TO,
      replyTo: email,
      subject,
      text: bodyLines,
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Contact form error:', err);
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }
});

app.listen(PORT, () => {
  console.log(`MWTrading backend listening on port ${PORT}`);
});
