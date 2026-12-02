const usuarioActivo = JSON.parse(localStorage.getItem('usuario_vial'));
const paginaActual = location.pathname.split('/').pop() || 'index.html';

// Redirigir directo a login.html si no hay sesión iniciada
if (!usuarioActivo && paginaActual !== 'login.html') {
  window.location.href = 'login.html';
}

const menuItems = `<div class="side-logo"><img src="imagenes/cecytemlogo.png" alt="Logo CECyTEM"><strong>CECYTO VIAL</strong></div>
<a href="index.html">⌂ Inicio</a>
<a href="senalamiento.html">🚸 Señalamiento vial</a>
<a href="reglamento.html">▤ Reglamento vial</a>
<a href="semaforos.html">🚦 Semáforos</a>
<a href="multas.html">▣ Multas</a>
<a href="campanas.html">📣 Campañas</a>
<a href="memorama.html">🧩 Juego interactivo</a>
<a href="chatbot.html">✦ Chatbot</a>
<a href="galeria.html">▧ Galería</a>
<hr style="border-color: rgba(255,255,255,0.2); margin: 8px 0;">
<a href="cuestionario.html">📝 Evaluación vial</a>
<a href="estadisticas.html">📊 Estadísticas</a>
${usuarioActivo && usuarioActivo.rol_id === 1 ? '<a href="panel_admin.html">⚙️ Panel Admin</a>' : ''}
<a href="#" onclick="cerrarSesionGlobal()">🚪 Cerrar Sesión (${usuarioActivo ? usuarioActivo.nombre : ''})</a>`;

function cerrarSesionGlobal() {
  localStorage.removeItem('usuario_vial');
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && !sidebar.innerHTML.trim()) sidebar.innerHTML = menuItems;
  
  document.querySelectorAll('.sidebar a').forEach(a => {
    if (a.getAttribute('href') === paginaActual) a.classList.add('active');
  });

  document.querySelectorAll('.faq-item summary').forEach(summary => {
    summary.addEventListener('click', () => {
      const details = summary.parentElement;
      if (details && details.querySelector('p')) {
        addChatMessage(summary.textContent, details.querySelector('p').textContent, 'faq');
      }
    });
  });
});

function toggleMenu() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}

function addChatMessage(question, answer, kind) {
  const messages = document.getElementById('chatMessages');
  if (!messages) return;
  if (kind !== 'faq') {
    const user = document.createElement('div');
    user.className = 'bubble user-bubble';
    user.textContent = question;
    messages.appendChild(user);
  }
  const bot = document.createElement('div');
  bot.className = 'bubble bot-bubble';
  bot.textContent = answer;
  messages.appendChild(bot);
  messages.scrollTop = messages.scrollHeight;
}

function askChat() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const question = input.value.trim();
  if (!question) return;
  const normalized = question.toLocaleLowerCase('es');
  const faqs = [...document.querySelectorAll('.faq-item')];
  let match = null, best = 0;
  faqs.forEach(item => {
    const q = item.querySelector('summary').textContent.toLocaleLowerCase('es');
    const a = item.querySelector('p').textContent;
    let score = 0;
    q.replace(/[¿?¡!.,]/g, '').split(/\s+/).forEach(word => {
      if (word.length > 3 && normalized.includes(word)) score++;
    });
    if (score > best) {
      best = score;
      match = { q, a };
    }
  });
  if (match && best > 0) addChatMessage(question, match.a);
  else addChatMessage(question, 'No encontré una respuesta exacta en las preguntas frecuentes. Revisa la sección correspondiente o pulsa “Más información” para consultar Gemini. Recuerda verificar los datos con la autoridad de tránsito local.');
  input.value = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'chatInput') askChat();
});