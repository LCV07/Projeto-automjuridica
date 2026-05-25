const nodemailer = require('nodemailer');
require('dotenv').config();

async function testSMTPConnection() {
  console.log('🔍 Testando configuração SMTP...\n');

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromEmail = process.env.FROM_EMAIL;

  if (!smtpHost || !smtpUser || !smtpPass || !fromEmail) {
    console.error('❌ Erro: Variáveis SMTP não configuradas.');
    console.log('\n📝 Configure seu .env com:');
    console.log('   SMTP_HOST=sandbox.smtp.mailtrap.io');
    console.log('   SMTP_PORT=2525');
    console.log('   SMTP_USER=seu_numero_mailtrap');
    console.log('   SMTP_PASS=sua_senha_mailtrap_COMPLETA');
    console.log('   FROM_EMAIL=seu-email@seu-escritorio.com\n');
    console.log('🔗 Crie uma conta gratuita em https://mailtrap.io\n');
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: false,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    const info = await transporter.verify();
    if (info) {
      console.log('✅ Conexão SMTP estabelecida com sucesso!\n');
      console.log(`📧 Servidor: ${smtpHost}:${smtpPort}`);
      console.log(`👤 Usuário: ${smtpUser}`);
      console.log(`📤 Remetente: ${fromEmail}\n`);

      // Enviar e-mail de teste
      console.log('📬 Enviando e-mail de teste...');
      const result = await transporter.sendMail({
        from: fromEmail,
        to: fromEmail,
        subject: '✅ Teste de Configuração SMTP - Automação Jurídica',
        text: 'Se você recebeu este e-mail, sua configuração SMTP está funcionando corretamente!\n\nVocê já pode iniciar o servidor com: npm start',
        html: '<h2>Teste de Configuração SMTP</h2><p>Se você recebeu este e-mail, sua configuração SMTP está funcionando corretamente!</p><p>Você já pode iniciar o servidor com: <code>npm start</code></p>',
      });

      console.log('✅ E-mail enviado com sucesso!');
      console.log(`📨 Message ID: ${result.messageId}\n`);
      console.log('🚀 Você pode agora iniciar o servidor com: npm start\n');
    }
  } catch (error) {
    console.error('❌ Erro ao testar conexão SMTP:');
    console.error(error.message);
    console.log('\n💡 Verifique se:');
    console.log('   1. Os dados no .env estão corretos');
    console.log('   2. A SENHA está COMPLETA (não use ****)');
    console.log('   3. A porta é 2525 (para Mailtrap)');
    console.log('   4. Sua conta Mailtrap está ativa\n');
    process.exit(1);
  }
}

testSMTPConnection();
