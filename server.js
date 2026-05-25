const express = require('express');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');
const Twilio = require('twilio');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const fromEmail = process.env.FROM_EMAIL || smtpUser;

const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const emailTransport = smtpHost && smtpUser && smtpPass
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })
  : null;

const twilioClient = twilioAccountSid && twilioAuthToken ? Twilio(twilioAccountSid, twilioAuthToken) : null;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

function buildEmailBody(notification) {
  return `Prezado(a) ${notification.clientName},\n\n` +
    `Há uma nova atualização sobre o processo ${notification.caseNumber}:\n\n` +
    `Tipo de ato: ${notification.eventType}\n` +
    `Data do ato: ${notification.eventDate ? notification.eventDate : 'Não informada'}\n` +
    `Descrição: ${notification.description}\n\n` +
    `Caso precise de mais informações, entre em contato com nosso escritório.\n\n` +
    `Atenciosamente,\nEquipe Jurídica`;
}

function buildSmsBody(notification) {
  return `Atualização processo ${notification.caseNumber}: ${notification.eventType}. ${notification.description}`;
}

app.post('/api/notifications/send', async (req, res) => {
  const notification = req.body;
  const channel = notification.channel || 'Email';
  const results = [];

  try {
    if ((channel === 'Email' || channel === 'Ambos') && notification.email) {
      if (!emailTransport) {
        throw new Error('Configuração SMTP não encontrada. Defina SMTP_HOST, SMTP_PORT, SMTP_USER e SMTP_PASS.');
      }
      const mailResult = await emailTransport.sendMail({
        from: fromEmail,
        to: notification.email,
        subject: `Atualização de processo ${notification.caseNumber}`,
        text: buildEmailBody(notification),
      });
      results.push({ channel: 'Email', accepted: mailResult.accepted, messageId: mailResult.messageId });
    }

    if ((channel === 'SMS' || channel === 'Ambos') && notification.phone) {
      if (!twilioClient || !twilioPhoneNumber) {
        results.push({ channel: 'SMS', error: 'Configuração Twilio não encontrada. Defina TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN e TWILIO_PHONE_NUMBER.' });
      } else {
        try {
          const smsResult = await twilioClient.messages.create({
            body: buildSmsBody(notification),
            from: twilioPhoneNumber,
            to: notification.phone,
          });
          results.push({ channel: 'SMS', sid: smsResult.sid, status: smsResult.status });
        } catch (smsError) {
          console.error('Erro ao enviar SMS:', smsError);
          results.push({ channel: 'SMS', error: smsError.message });
        }
      }
    }

    if (!results.length) {
      return res.status(400).json({ success: false, message: 'Nenhum canal válido informado para envio.' });
    }

    return res.json({ success: true, details: results });
  } catch (error) {
    console.error('Erro ao enviar notificação:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Expor configuração relevante para o frontend (se Twilio/SMS está disponível)
app.get('/api/config', (req, res) => {
  res.json({
    twilio: Boolean(twilioAccountSid && twilioAuthToken && twilioPhoneNumber),
    smtp: Boolean(smtpHost && smtpUser && smtpPass),
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
