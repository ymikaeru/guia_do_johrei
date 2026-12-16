/* ============================================================
   js/leitura.js — conforto de leitura
   1. Retomar o artigo do ponto onde a pessoa parou.
   2. Um único controle de tamanho de letra para o site todo.
   Carregado depois de modal.js (envolve openModal).
   ============================================================ */
(function () {
    'use strict';

    /* ---------- 1. Retomar de onde parou ---------- */
    // Guarda, por artigo, a fração já rolada (0–1) em localStorage.johrei_pos.
    // Só os 300 mais recentes; artigo lido até o fim sai da lista.
    const KEY = 'johrei_pos';
    const MAX = 300;
    let pos = {};
    try { pos = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { pos = {}; }

    function persist() {
        const ids = Object.keys(pos);
        if (ids.length > MAX) {
            ids.sort((a, b) => pos[a].t - pos[b].t).slice(0, ids.length - MAX).forEach(id => delete pos[id]);
        }
        try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {}
    }

    const container = () => document.getElementById('modalScrollContainer');
    const currentId = () => {
        try { return (typeof currentModalItem !== 'undefined' && currentModalItem) ? currentModalItem.id : null; }
        catch (e) { return null; }
    };
    const readerOpen = () => {
        const m = document.getElementById('readModal');
        return !!m && !m.classList.contains('hidden');
    };

    let quietUntil = 0;   // logo após abrir, o leitor zera a rolagem: não gravar esse zero
    let saveTimer = null;

    function save() {
        const sc = container();
        const id = currentId();
        if (!sc || !id || !readerOpen() || Date.now() < quietUntil) return;
        const max = sc.scrollHeight - sc.clientHeight;
        if (max < 200) return;                       // texto curto: não há o que retomar
        const p = sc.scrollTop / max;
        if (p > 0.95 || p < 0.03) delete pos[id];    // terminou, ou voltou ao começo
        else pos[id] = { p: Math.round(p * 1000) / 1000, t: Date.now() };
        persist();
    }

    function hidePill() {
        const el = document.getElementById('resumePill');
        if (el) el.remove();
    }
    function showPill() {
        hidePill();
        const card = document.getElementById('modalCard');
        if (!card) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'resumePill';
        b.className = 'resume-pill';
        b.innerHTML = '<span aria-hidden="true">↑</span> Voltar ao início';
        b.onclick = () => {
            const sc = container();
            if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
            const id = currentId();
            if (id) { delete pos[id]; persist(); }
            hidePill();
        };
        card.appendChild(b);
        setTimeout(hidePill, 8000);
    }

    function restore(id) {
        const saved = pos[id];
        const sc = container();
        // Link para um parágrafo específico (preview do admin) tem prioridade.
        if (!saved || !sc || new URLSearchParams(location.search).get('focus')) return;
        if (currentId() !== id) return;
        const max = sc.scrollHeight - sc.clientHeight;
        if (max < 200) return;
        sc.scrollTo({ top: Math.round(saved.p * max), behavior: 'instant' });
        showPill();
    }

    const _openModal = window.openModal;
    if (typeof _openModal === 'function') {
        window.openModal = function () {
            save();                       // troca de artigo dentro do leitor: grava o anterior
            quietUntil = Date.now() + 900;
            hidePill();
            const r = _openModal.apply(this, arguments);
            const id = currentId();
            if (id && pos[id]) setTimeout(() => restore(id), 380);
            return r;
        };
    }
    const _closeModal = window.closeModal;
    if (typeof _closeModal === 'function') {
        window.closeModal = function () {
            save();
            hidePill();
            return _closeModal.apply(this, arguments);
        };
    }
    document.addEventListener('scroll', e => {
        if (e.target !== container()) return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, 400);
    }, { capture: true, passive: true });
    window.addEventListener('pagehide', save);

    /* ---------- 2. Tamanho da letra: um controle para o site todo ---------- */
    // Os botões A− / A+ mudam o texto de leitura (12–32px) e, junto, a
    // interface (listas, home, menus: 14–20px), na proporção de metade do passo.
    window.changeTextSize = function (delta) {
        const cur = (typeof STATE !== 'undefined' && STATE.modalFontSize) || parseInt(localStorage.getItem('modalFontSize'), 10) || 18;
        const next = Math.max(12, Math.min(32, cur + delta));
        if (typeof window.setModalFontSize === 'function') window.setModalFontSize(next);
        const site = Math.max(14, Math.min(20, Math.round(16 + (next - 18) / 2)));
        if (typeof window.setSiteFontSize === 'function') window.setSiteFontSize(site);
    };
})();
