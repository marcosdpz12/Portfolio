/* =====================================================
   script.js — Portfólio Marcos Antonio Rocha
   Fundo interativo, navegação, terminal automatizado
   e registro de interações (ver interactions-db.js)
   ===================================================== */
(function () {
  PortfolioDB.log('page_view', document.title);

  // ---------- INTERACTIVE B&W BACKGROUND ----------
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr;
  let particles = [];
  const mouse = {x: null, y: null, active: false};
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    const count = Math.min(110, Math.floor((w * h) / 14000));
    particles = Array.from({length: count}, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6
    }));
  }

  sizeCanvas();
  initParticles();
  window.addEventListener('resize', () => { sizeCanvas(); initParticles(); });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  });
  window.addEventListener('mouseleave', () => { mouse.active = false; });
  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; mouse.active = true;
    }
  }, {passive: true});

  function tick() {
    ctx.clearRect(0, 0, w, h);

    const drift = scrollVelocity * 0.02;
    scrollVelocity *= 0.9;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy + drift;

      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;

      if (mouse.active) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          const force = (130 - dist) / 130;
          p.x += (dx / (dist || 1)) * force * 1.6;
          p.y += (dy / (dist || 1)) * force * 1.6;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.12 * (1 - dist / 120)) + ')';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      if (mouse.active) {
        const dx = particles[i].x - mouse.x, dy = particles[i].y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * (1 - dist / 150)) + ')';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(tick);
  }

  if (reduceMotion) {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();
    });
  } else {
    requestAnimationFrame(tick);
  }

  // ---------- SCROLL PROGRESS BAR + SCROLL-DRIVEN VELOCITY ----------
  const progressBar = document.getElementById('scrollProgress');
  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
    scrollVelocity += (scrollY - lastScrollY) * 0.4;
    lastScrollY = scrollY;

    [25, 50, 75, 100].forEach(mark => {
      if (pct >= mark) PortfolioDB.logScrollDepthOnce(mark);
    });
  }
  document.addEventListener('scroll', onScroll, {passive: true});
  onScroll();

  // ---------- PARALLAX ON HERO ELEMENTS ----------
  const badgeCard = document.querySelector('.badge-card');
  const terminalEl = document.getElementById('terminal');
  function onParallax() {
    if (reduceMotion) return;
    const y = window.scrollY;
    if (badgeCard) badgeCard.style.transform = 'translateY(' + Math.min(y * 0.04, 40) + 'px)';
    if (terminalEl) terminalEl.style.transform = 'translateY(' + Math.min(y * 0.02, 20) + 'px)';
  }
  document.addEventListener('scroll', onParallax, {passive: true});

  // ---------- NAV TOGGLE + ACTIVE LINK ----------
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    PortfolioDB.log('nav_click', a.getAttribute('href'));
  }));

  const sections = ['sobre', 'formacao', 'experiencia', 'terminal', 'contato']
    .map(id => document.getElementById(id)).filter(Boolean);
  const navA = navLinks.querySelectorAll('a');
  const setActive = () => {
    let current = sections[0];
    sections.forEach(s => { if (window.scrollY + 120 >= s.offsetTop) current = s; });
    navA.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
  };
  document.addEventListener('scroll', setActive, {passive: true});
  setActive();

  // ---------- SCROLL REVEAL + SECTION VIEW LOGGING ----------
  const revealEls = document.querySelectorAll('.card, .tl-item, .skill-chip');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in-view'); });
  }, {threshold: 0.15});
  revealEls.forEach(el => io.observe(el));

  const sectionIo = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) PortfolioDB.logSectionOnce(e.target.id); });
  }, {threshold: 0.4});
  document.querySelectorAll('main section[id]').forEach(s => sectionIo.observe(s));

  // ---------- LIVE CLOCK + OFFICE STATUS (America/Sao_Paulo) ----------
  const clockEl = document.getElementById('clockNow');
  const statusEl = document.getElementById('officeStatus');
  function updateClock() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false
    });
    const parts = fmt.formatToParts(now);
    const hour = parseInt(parts.find(p => p.type === 'hour').value, 10);
    clockEl.textContent = fmt.format(now);
    const weekday = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Sao_Paulo', weekday: 'short'}).format(now);
    const isWeekday = !['Sat', 'Sun'].includes(weekday);
    const inHours = isWeekday && hour >= 8 && hour < 18;
    statusEl.innerHTML = inHours
      ? '<span style="color:#ffffff">● em expediente</span>'
      : '<span style="color:var(--text-faint)">● fora do expediente</span>';
  }
  updateClock();
  setInterval(updateClock, 30000);

  // ---------- COPY BUTTONS ----------
  const toast = document.getElementById('toast');
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2000);
  }
  function copyText(text, label) {
    navigator.clipboard.writeText(text).then(() => showToast(label + ' copiado!'))
      .catch(() => showToast('Não foi possível copiar'));
  }
  document.getElementById('copyPhoneBtn').addEventListener('click', () => {
    copyText('(62) 99228-7208', 'Telefone');
    PortfolioDB.log('copy_phone');
  });
  document.getElementById('copyEmailBtn').addEventListener('click', () => {
    copyText('marcosdpz23@gmail.com', 'E-mail');
    PortfolioDB.log('copy_email');
  });
  document.querySelectorAll('a[href^="mailto:"]').forEach(a =>
    a.addEventListener('click', () => PortfolioDB.log('click_email')));
  document.querySelectorAll('a[href^="https://wa.me"]').forEach(a =>
    a.addEventListener('click', () => PortfolioDB.log('click_whatsapp')));

  // ---------- TERMINAL ----------
  const termBody = document.getElementById('termBody');
  const termForm = document.getElementById('termForm');
  const termInput = document.getElementById('termInput');

  const responses = {
    ajuda: () => [
      'Comandos disponíveis:',
      '  sobre        — objetivo profissional',
      '  formacao     — formação acadêmica',
      '  cursos       — cursos e qualificações',
      '  experiencia  — histórico profissional',
      '  habilidades  — competências',
      '  contato      — e-mail, telefone e localização',
      '  limpar       — limpa a tela'
    ].join('\n'),
    sobre: () => 'Atuar na Área Administrativa como Auxiliar ou Assistente, aplicando conhecimentos em rotinas de escritório, gestão de documentos e suporte operacional, visando a otimização de processos internos.',
    formacao: () => [
      '• Ensino Superior em Engenharia de Software (Cursando)',
      '• Ensino Médio Completo — CEPMG, 13 de Maio'
    ].join('\n'),
    cursos: () => [
      '• Administração Estratégica (Concluído)',
      '• Informática Avançada — Pacote Office: Word e Excel'
    ].join('\n'),
    experiencia: () => [
      '[1] Atendente de Operações · McDonald\'s · 3 meses',
      '    Suporte ao cliente, agilidade no fluxo de atendimento e controle de padrões operacionais.',
      '',
      '[2] Assistente de Loja · Calvin Klein · Freelancer',
      '    Organização de estoque, reposição estratégica de mercadorias e atendimento direto ao público.',
      '',
      '[3] Assistente de Loja · Nike · Freelancer, 2 meses',
      '    Suporte logístico interno, organização do PDV e atendimento consultivo.'
    ].join('\n'),
    habilidades: () => [
      '01 · Domínio do Pacote Office (Planilhas e documentos)',
      '02 · Excelência no Atendimento ao Cliente',
      '03 · Gestão de Tempo e Organização',
      '04 · Proatividade e Resolução de Problemas',
      '05 · Trabalho em Equipe',
      '06 · Desenho e Ilustração'
    ].join('\n'),
    contato: () => 'E-mail: marcosdpz23@gmail.com  ·  Telefone: (62) 99228-7208  ·  Alexânia - GO / Nova Alexânia',
    whoami: () => 'Marcos Antonio Rocha — Auxiliar Administrativo · Estudante de Engenharia de Software'
  };

  function printLine(html) {
    const p = document.createElement('p');
    p.className = 'term-line';
    p.innerHTML = html;
    termBody.appendChild(p);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    printLine('<span class="p">$</span> <span class="cmd">' + escapeHtml(raw) + '</span>');
    if (!cmd) return;
    PortfolioDB.log('terminal_command', cmd);
    if (cmd === 'limpar' || cmd === 'clear') {
      termBody.innerHTML = '';
      return;
    }
    if (responses[cmd]) {
      printLine(escapeHtml(responses[cmd]()).replace(/\n/g, '<br>'));
    } else {
      printLine('Comando não encontrado: "' + escapeHtml(cmd) + '". Digite <span class="cmd">ajuda</span> para ver as opções.');
    }
  }

  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = termInput.value;
    termInput.value = '';
    runCommand(val);
  });

  document.querySelectorAll('.term-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      runCommand(chip.dataset.cmd);
      termInput.focus();
    });
  });

  const boot = [
    'curriculo.sh v1.0 — inicializando…',
    'Carregando perfil de Marcos Antonio Rocha… OK',
    'Digite um comando ou clique em um dos atalhos abaixo.',
    'Comece com: ajuda'
  ];
  boot.forEach((line, i) => {
    setTimeout(() => printLine(escapeHtml(line)), i * 260);
  });

  // ---------- ADMIN PANEL (estatísticas locais de interação) ----------
  const adminLink = document.getElementById('adminLink');
  const adminPanel = document.getElementById('adminPanel');
  const adminClose = document.getElementById('adminClose');
  const adminStats = document.getElementById('adminStats');
  const adminTableBody = document.getElementById('adminTableBody');
  const adminExport = document.getElementById('adminExport');
  const adminClear = document.getElementById('adminClear');

  function renderAdmin() {
    const s = PortfolioDB.summary();
    adminStats.innerHTML = `
      <div class="admin-stat"><strong>${s.total}</strong>interações registradas</div>
      <div class="admin-stat"><strong>${s.sessions}</strong>sessões (visitas)</div>
      <div class="admin-stat"><strong>${s.byType.terminal_command || 0}</strong>comandos no terminal</div>
      <div class="admin-stat"><strong>${(s.byType.click_email || 0) + (s.byType.click_whatsapp || 0)}</strong>cliques de contato</div>
    `;
    const records = PortfolioDB.getAll().slice(-40).reverse();
    adminTableBody.innerHTML = records.map(r => `
      <tr>
        <td>${new Date(r.timestamp).toLocaleString('pt-BR')}</td>
        <td>${r.type}</td>
        <td>${r.label || '—'}</td>
      </tr>
    `).join('') || '<tr><td colspan="3">Nenhuma interação registrada ainda.</td></tr>';
  }

  adminLink.addEventListener('click', () => {
    renderAdmin();
    adminPanel.classList.add('open');
  });
  adminClose.addEventListener('click', () => adminPanel.classList.remove('open'));
  adminExport.addEventListener('click', () => PortfolioDB.exportJSON());
  adminClear.addEventListener('click', () => {
    if (confirm('Isso apaga todas as interações salvas neste navegador. Continuar?')) {
      PortfolioDB.clearAll();
      renderAdmin();
    }
  });
})();
