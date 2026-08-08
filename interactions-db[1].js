/* =====================================================
   interactions-db.js
   "Banco de dados" de interações da página.

   IMPORTANTE — leia antes de usar:
   Este site é um arquivo estático (sem servidor), então não existe
   um banco de dados central que reúna dados de TODOS os visitantes.
   O que este arquivo faz é registrar as interações no navegador de
   CADA visitante (via localStorage), como uma tabela simples que
   pode ser vista, exportada (.json) ou limpa por quem está usando
   aquele navegador — inclusive por você, ao abrir o próprio site.

   Se um dia você quiser dados centralizados (todos os visitantes,
   de qualquer dispositivo), é preciso um backend (ex.: Supabase,
   Firebase, um endpoint simples com Cloudflare Workers, etc.).
   ===================================================== */

const PortfolioDB = (function () {
  const STORAGE_KEY = 'portfolio_interactions_v1';
  const SESSION_KEY = 'portfolio_session_id';
  const MAX_RECORDS = 500; // evita crescer sem limite no navegador

  function getSessionId() {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  }

  function readAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('PortfolioDB: não foi possível ler os dados salvos.', e);
      return [];
    }
  }

  function writeAll(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      return true;
    } catch (e) {
      console.warn('PortfolioDB: não foi possível salvar os dados.', e);
      return false;
    }
  }

  /**
   * Registra uma interação.
   * @param {string} type  - categoria do evento (ex: 'page_view', 'terminal_command')
   * @param {string} label - detalhe legível (ex: 'sobre', 'copiar_email')
   * @param {object} meta  - dados extras opcionais
   */
  function log(type, label, meta) {
    const records = readAll();
    records.push({
      id: 'i_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type: type,
      label: label || '',
      meta: meta || {},
      page: window.location.pathname,
      session: getSessionId(),
      timestamp: new Date().toISOString()
    });
    // mantém só os registros mais recentes
    const trimmed = records.slice(-MAX_RECORDS);
    writeAll(trimmed);
    return trimmed;
  }

  function getAll() {
    return readAll();
  }

  function clearAll() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function summary() {
    const records = readAll();
    const byType = {};
    records.forEach(r => { byType[r.type] = (byType[r.type] || 0) + 1; });
    const sessions = new Set(records.map(r => r.session));
    return {
      total: records.length,
      sessions: sessions.size,
      byType: byType,
      firstAt: records[0] ? records[0].timestamp : null,
      lastAt: records[records.length - 1] ? records[records.length - 1].timestamp : null
    };
  }

  function exportJSON() {
    const records = readAll();
    const blob = new Blob([JSON.stringify(records, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interacoes-portfolio-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Marca views de seção uma única vez por sessão, para não inflar o log
  const seenSections = new Set();
  function logSectionOnce(sectionId) {
    if (seenSections.has(sectionId)) return;
    seenSections.add(sectionId);
    log('section_view', sectionId);
  }

  // Marca marcos de rolagem uma única vez por sessão
  const seenDepths = new Set();
  function logScrollDepthOnce(pct) {
    if (seenDepths.has(pct)) return;
    seenDepths.add(pct);
    log('scroll_depth', pct + '%');
  }

  return {
    log: log,
    getAll: getAll,
    clearAll: clearAll,
    summary: summary,
    exportJSON: exportJSON,
    logSectionOnce: logSectionOnce,
    logScrollDepthOnce: logScrollDepthOnce
  };
})();
