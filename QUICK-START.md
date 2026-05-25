# ⚡ Quick Start SMTP

## 1️⃣ Obter Credenciais Mailtrap (3 minutos)

1. Acesse: **https://mailtrap.io**
2. Crie conta grátis (não precisa cartão de crédito)
3. Vá para **Email Testing** → **Integrations** → **Nodemailer**
4. Copie `user` e `pass`

## 2️⃣ Configurar .env

Abra o arquivo `.env` e atualize:

```env
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=XXXXX  ← Cole aqui
SMTP_PASS=XXXXX  ← Cole aqui
FROM_EMAIL=notificacoes@seu-escritorio.com
PORT=3000
```

## 3️⃣ Testar Conexão

```bash
npm run test-smtp
```

Você deve ver: ✅ E-mail de teste enviado com sucesso!

## 4️⃣ Iniciar Servidor

```bash
npm start
```

Acesse: **http://localhost:3000**

## 5️⃣ Enviar Primeira Notificação

1. Clique em **Comunicações**
2. Preencha o formulário
3. Escolha canal **E-mail**
4. Clique em **Agendar notificação**
5. Clique em **Enviar agora**

✅ Pronto! A notificação será enviada.

---

**Documentação completa**: Veja `SMTP-SETUP.md` para opções avançadas (Gmail, SendGrid, etc.)
