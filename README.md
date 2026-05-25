# Automação de Comunicação Jurídica

Protótipo de um sistema para automatizar o fluxo de comunicação com clientes e gerar relatórios de audiências para advogados.

## Funcionalidades

- Cadastro de notificações de atos processuais, prazos, decisões e audiências.
- Simulação de envio de notificações com status pendente / enviado.
- Geração de relatórios estruturados de audiências.
- Exportação de relatórios em arquivo de texto.
- Interface simples para gerenciamento de comunicações e relatórios.
- Persistência local via `localStorage`.

## Estrutura do projeto

- `index.html` — interface principal.
- `styles.css` — estilos visuais do sistema.
- `app.js` — lógica de cadastro, envio e geração de relatórios.
- `server.js` — backend Express para envio de e-mail e SMS reais.
- `package.json` — dependências e scripts.

## Como usar

1. Abra um terminal em `Projeto_AutomJuridica`.
2. Execute `npm install` (requer Node.js).
3. Crie um arquivo `.env` com as variáveis abaixo.
4. Execute `npm start`.
5. Acesse `http://localhost:3000`.

## Backend para envio de e-mail / SMS

Este protótipo inclui um backend Express que serve os arquivos estáticos e expõe a API de envio de notificações.

### Variáveis de ambiente

- `SMTP_HOST` - host do servidor SMTP
- `SMTP_PORT` - porta SMTP (geralmente `587` ou `465`)
- `SMTP_USER` - usuário SMTP
- `SMTP_PASS` - senha SMTP
- `FROM_EMAIL` - endereço remetente para e-mails
- `TWILIO_ACCOUNT_SID` - SID da conta Twilio
- `TWILIO_AUTH_TOKEN` - token de autenticação Twilio
- `TWILIO_PHONE_NUMBER` - número de origem Twilio para envio de SMS

## Observação

Se o comando `npm` não for reconhecido, instale o Node.js em seu sistema antes de prosseguir.

## Live Demo
https://lcv-autjuridica.netlify.app/