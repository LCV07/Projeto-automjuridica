const state = {
  notifications: [],
  reports: [],
  activity: [],
};

const STORAGE_KEY = 'automacaoJuridicaState';
const apiUrl = window.location.protocol.startsWith('http') ? '/api/notifications/send' : null;
let backendAvailable = Boolean(apiUrl);

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  try {
    const data = JSON.parse(stored);
    state.notifications = data.notifications || [];
    state.reports = data.reports || [];
    state.activity = data.activity || [];
  } catch (error) {
    console.warn('Falha ao carregar estado:', error);
  }
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

function renderStats() {
  document.getElementById('stat-cases').textContent = new Set(state.notifications.map((item) => item.caseNumber)).size;
  document.getElementById('stat-notifications').textContent = state.notifications.filter((item) => item.status === 'Pendente').length;
  document.getElementById('stat-hearings').textContent = state.reports.length;
}

function renderActivity() {
  const list = document.getElementById('recent-activity');
  list.innerHTML = '';
  const entries = [...state.activity].slice(-6).reverse();
  if (!entries.length) {
    const empty = document.createElement('li');
    empty.textContent = 'Nenhuma atividade registrada.';
    list.appendChild(empty);
    return;
  }
  entries.forEach((entry) => {
    const item = document.createElement('li');
    item.textContent = `${formatDate(entry.date)} — ${entry.message}`;
    list.appendChild(item);
  });
}

function addActivity(message) {
  state.activity.push({ message, date: new Date().toISOString() });
  saveState();
  renderActivity();
}

// Consulta configuração do backend para ajustar a UI (ex.: disponibilidade de Twilio)
async function checkConfigAndAdjustUI() {
  if (!window.location.protocol.startsWith('http')) {
    // Mostrar nota indicando que o backend não está acessível quando aberto via file://
    const backendNote = document.getElementById('backend-note');
    if (backendNote) {
      backendNote.style.display = 'block';
      backendNote.textContent = 'Backend não disponível localmente. Abra a cópia do projeto via http://localhost:3000 para habilitar envio de e-mails/SMS.';
    }
    backendAvailable = false;
    return;
  }
  try {
    const res = await fetch('/api/config');
    if (!res.ok) return;
    const cfg = await res.json();
    const channelSelect = document.getElementById('event-channel');
    if (!channelSelect) return;
    // Se Twilio não estiver configurado, desabilita a opção "Ambos" e mostra aviso
    if (!cfg.twilio) {
      for (const opt of Array.from(channelSelect.options)) {
        if (opt.value === 'Ambos') opt.disabled = true;
      }
      const note = document.createElement('div');
      note.className = 'muted small';
      note.style.marginTop = '6px';
      note.textContent = 'Observação: SMS (Twilio) não configurado — opção "Ambos" indisponível.';
      channelSelect.parentNode.appendChild(note);
    }
    // indicar que o backend está disponível para envio
    backendAvailable = Boolean(cfg.smtp || cfg.twilio);
    if (backendAvailable) {
      const backendNote = document.getElementById('backend-note');
      if (backendNote) backendNote.style.display = 'none';
    }
  } catch (e) {
    // falha silenciosa — mantemos comportamento padrão
    console.warn('Não foi possível consultar /api/config', e);
  }
}

async function dispatchNotification(notification) {
  if (!apiUrl) {
    addActivity('Backend não disponível. Inicie o servidor para enviar e-mails/SMS reais.');
    return;
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notification),
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result?.message || 'Falha no envio');
    }
    notification.status = 'Enviado';
    addActivity(`Notificação enviada via ${notification.channel.toLowerCase()} para ${notification.clientName}`);
  } catch (error) {
    notification.status = 'Erro';
    addActivity(`Falha ao enviar para ${notification.clientName}: ${error.message}`);
    console.error(error);
  } finally {
    saveState();
    renderNotifications();
    renderStats();
  }
}

function renderNotifications() {
  const container = document.getElementById('notification-list');
  container.innerHTML = '';
  if (!state.notifications.length) {
    container.innerHTML = '<p>Nenhuma notificação agendada.</p>';
    return;
  }
  state.notifications.forEach((notification, index) => {
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div>
          <h3>${notification.eventType}</h3>
          <p><strong>Cliente:</strong> ${notification.clientName}</p>
          <p><strong>Processo:</strong> ${notification.caseNumber}</p>
          <p><strong>E-mail:</strong> ${notification.email || 'Não informado'}</p>
          <p><strong>Telefone:</strong> ${notification.phone || 'Não informado'}</p>
          <p><strong>Canal:</strong> ${notification.channel}</p>
          <p><strong>Data:</strong> ${formatDate(notification.eventDate)}</p>
          <p>${notification.description}</p>
        </div>
        <div style="text-align:right;">
          <span class="badge ${notification.status === 'Enviado' ? 'sent' : notification.status === 'Erro' ? 'danger' : 'pending'}">${notification.status}</span>
          <button class="small-button" data-action="send" data-index="${index}">${notification.status === 'Enviado' ? 'Reenviar' : 'Enviar agora'}</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderReports() {
  const container = document.getElementById('report-list');
  container.innerHTML = '';
  if (!state.reports.length) {
    container.innerHTML = '<p>Nenhum relatório gerado.</p>';
    return;
  }
  state.reports.forEach((report, index) => {
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
        <div>
          <h3>Relatório de audiência</h3>
          <p><strong>Advogado:</strong> ${report.attorneyName}</p>
          <p><strong>Processo:</strong> ${report.hearingCase}</p>
          <p><strong>Data:</strong> ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(report.hearingDate))} ${report.hearingTime}</p>
          <p><strong>Local / Link:</strong> ${report.hearingLocation}</p>
        </div>
        <div style="text-align:right;">
          <button class="small-button" data-action="download-report" data-index="${index}">Exportar</button>
        </div>
      </div>
      <p style="margin-top:12px; color: var(--muted);">${report.hearingSummary.substring(0, 160)}${report.hearingSummary.length > 160 ? '...' : ''}</p>
    `;
    container.appendChild(card);
  });
}

function handleNotificationForm(event) {
  event.preventDefault();
  const notification = {
    clientName: document.getElementById('client-name').value.trim(),
    caseNumber: document.getElementById('case-number').value.trim(),
    email: document.getElementById('client-email').value.trim(),
    phone: document.getElementById('client-phone').value.trim(),
    channel: document.getElementById('event-channel').value,
    eventType: document.getElementById('event-type').value,
    description: document.getElementById('event-description').value.trim(),
    eventDate: document.getElementById('event-date').value,
    status: 'Pendente',
    createdAt: new Date().toISOString(),
  };
  state.notifications.push(notification);
  addActivity(`Notificação cadastrada para processo ${notification.caseNumber}`);
  saveState();
  renderNotifications();
  renderStats();
  if (apiUrl) {
    dispatchNotification(notification);
  }
  event.target.reset();
}

function handleReportForm(event) {
  event.preventDefault();
  const report = {
    attorneyName: document.getElementById('attorney-name').value.trim(),
    hearingDate: document.getElementById('hearing-date').value,
    hearingTime: document.getElementById('hearing-time').value,
    hearingLocation: document.getElementById('hearing-location').value.trim(),
    hearingCase: document.getElementById('hearing-case').value.trim(),
    hearingSummary: document.getElementById('hearing-summary').value.trim(),
    createdAt: new Date().toISOString(),
  };
  state.reports.push(report);
  addActivity(`Relatório gerado para audiência do processo ${report.hearingCase}`);
  saveState();
  renderReports();
  renderStats();
  event.target.reset();
}

function sendNotification(index) {
  const notification = state.notifications[index];
  if (!notification) return;
  if (!backendAvailable) {
    addActivity('Backend não disponível. Abra a aplicação via http://localhost:3000 para enviar.');
    return;
  }
  // marca como enviando imediatamente para feedback UI
  notification.status = 'Enviando...';
  saveState();
  renderNotifications();
  dispatchNotification(notification);
}

function downloadReport(index) {
  const report = state.reports[index];
  if (!report) return;
  const content = `Relatório de Audiência\n\nAdvogado: ${report.attorneyName}\nProcesso: ${report.hearingCase}\nData: ${report.hearingDate} ${report.hearingTime}\nLocal/Link: ${report.hearingLocation}\n\nResumo:\n${report.hearingSummary}\n\nGerado em: ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(report.createdAt))}`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `relatorio-audiencia-${report.hearingCase.replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function attachListeners() {
  document.getElementById('notification-form').addEventListener('submit', handleNotificationForm);
  document.getElementById('report-form').addEventListener('submit', handleReportForm);
  document.getElementById('notification-list').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const index = Number(button.dataset.index);
    if (button.dataset.action === 'send') {
      sendNotification(index);
    }
  });
  document.getElementById('report-list').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const index = Number(button.dataset.index);
    if (button.dataset.action === 'download-report') {
      downloadReport(index);
    }
  });
  document.querySelectorAll('.tab-button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab-button').forEach((btn) => btn.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
      button.classList.add('active');
      document.getElementById(button.dataset.tab).classList.add('active');
    });
  });
}

function renderAll() {
  renderStats();
  renderActivity();
  renderNotifications();
  renderReports();
}

function initialize() {
  loadState();
  checkConfigAndAdjustUI().finally(() => attachListeners());
  renderAll();
}

initialize();
