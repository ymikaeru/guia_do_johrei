/* ============================================================
   js/home.js — Tela inicial do guia (#homeView).

   Regra de conteúdo: nada aqui é texto redigido para o site.
   Citações são frases literais de Meishu-Sama, conferidas contra
   o ensinamento de origem (ver STEPS); títulos são os nomes das
   seções que já existem nos dados; o resto são rótulos de interface.

   Estado: STATE.homeOpen. A home abre no carregamento (sem link
   direto para artigo) e pela aba/logo "Início"; fecha ao trocar de
   aba ou aplicar filtro. Os dados vêm de STATE.tabStructure, que
   core.js carrega em segundo plano.
   ============================================================ */
(function () {
    'use strict';

    const $ = id => document.getElementById(id);
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const title = a => {
        const t = (a.titulo || a.title_pt || a.title || '').trim();
        return typeof cleanTitle === 'function' ? cleanTitle(t) : t;
    };
    const body = a => a.conteudo || a.content_pt || a.content || '';
    const words = a => body(a).split(/\s+/).filter(Boolean).length;
    const minutes = a => Math.max(1, Math.round(words(a) / 180));
    const plain = s => s.replace(/\*\*/g, '').replace(/　/g, ' ').replace(/\s+/g, ' ').trim();
    const excerpt = (a, n) => { const t = plain(body(a)); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; };
    const fmtMin = m => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '') : m + ' min';
    const dataUrl = f => (typeof window.guiaDataUrl === 'function') ? window.guiaDataUrl(f) : 'data/' + f;

    function formatBody(text) {
        return text.replace(/　/g, ' ').split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
            .map(p => '<p>' + esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') + '</p>').join('');
    }

    // Abertura e etapas. Cada citação é conferida em tempo de execução contra o
    // texto do artigo `from`; se o conteúdo mudar e a frase deixar de existir,
    // ela simplesmente não é exibida (nunca mostramos citação que não confere).
    const HERO = {
        from: 'JK2_24',
        quote: 'Alguns ministram de forma estilo metralhadora, achando que se fizerem no corpo todo acabarão acertando algum ponto vital, mas isso é inútil.',
        lead: 'Se acertar o ponto vital, a cura é rápida, mas se errar, não cura.'
    };
    const REGIOES = ['ombros', 'cabeca_cerebro', 'pescoco', 'rins', 'coracao', 'coluna_lombar'];
    const STEPS = [
        { tab: 'pratica', cat: 1, from: 'pratica_005', quote: 'Por isso, o maior treino do Johrei é o treino de retirar a força.' },
        { tab: 'pratica', cat: 2, from: 'pratica_025', quote: 'Se não bagunçarmos essa ordem, a cura será melhor e o efeito será bom.' },
        { tab: 'pratica', cat: 0, from: 'pratica_003', quote: 'Ao ministrar o mesmo Johrei, se acertarem em cheio o ponto vital, a cura será muito mais rápida.' },
        { tab: 'estudo_aprofundado', subs: ['fundamentos'], from: 'JK1_3', quote: 'Como em tudo, o ponto vital vem em primeiro lugar.' },
        { tab: 'estudo_aprofundado', subs: REGIOES, from: 'JK1_0', quote: 'Se você compreender esses pontos vitais, não haverá dificuldade alguma.' },
        { tab: 'fundamentos', from: 'fundamentos_001', quote: 'Pois bem, ocorre uma ação fisiológica natural que tenta expelir essas toxinas para o exterior. Nós chamamos isso de ação purificadora.' },
        { tab: 'estudo_aprofundado', subs: ['por_purificacoes'], from: 'JK2_24', quote: 'Às vezes, ocorre febre em todo o corpo devido a uma solidificação de toxinas muito pequena, mas se ministrar nessa solidificação de toxinas, a febre cederá imediatamente.' }
    ];
    const QUICK = ['Dor de Cabeça', 'Asma', 'Insônia', 'Dor de Estômago', 'Hipertensão'];

    let built = false;
    let openingFromHome = false;

    /* ---------- Abrir / fechar ---------- */
    function readerIsOpen() {
        const m = $('readModal');
        return !!m && !m.classList.contains('hidden');
    }

    window.openHome = function () {
        if (typeof clearBodyFilter === 'function') clearBodyFilter();
        if (typeof clearConditionGuide === 'function') clearConditionGuide();
        STATE.homeOpen = true;
        document.body.classList.add('home-open');
        const view = $('homeView');
        if (view) view.hidden = false;
        build();
        refreshHistory();
        if (typeof renderTabs === 'function' && STATE.data && Object.keys(STATE.data).length) renderTabs();
        if (typeof trackTabView === 'function') trackTabView('home');
        window.scrollTo(0, 0);
    };

    window.closeHome = function () {
        if (!STATE.homeOpen) return;
        STATE.homeOpen = false;
        document.body.classList.remove('home-open');
        const view = $('homeView');
        if (view) view.hidden = true;
    };

    // Trocar de aba fecha a home — menos quando a troca é só o leitor
    // sincronizando o fundo (artigo aberto a partir da home, ou "próximo
    // artigo" dentro do leitor): aí a pessoa volta para a home ao fechar.
    const _setTab = window.setTab;
    if (typeof _setTab === 'function') {
        window.setTab = function () {
            if (STATE.homeOpen && !openingFromHome && !readerIsOpen()) window.closeHome();
            return _setTab.apply(this, arguments);
        };
    }
    // Um filtro aplicado (tag, ponto focal, fonte, região) mostra a lista.
    const _applyFilters = window.applyFilters;
    if (typeof _applyFilters === 'function') {
        window.applyFilters = function () {
            if (STATE.homeOpen && !openingFromHome) {
                const filtering = (STATE.activeTags || []).length || (STATE.activeFocusPoints || []).length ||
                    (STATE.activeSources || []).length || (STATE.activeCategories || []).length || STATE.bodyFilter;
                if (filtering) window.closeHome();
            }
            return _applyFilters.apply(this, arguments);
        };
    }

    /* ---------- Dados ---------- */
    async function whenTab(id) {
        for (let i = 0; i < 200 && !(STATE.tabStructure && STATE.tabStructure[id]); i++) {
            const pending = STATE._tabLoading && STATE._tabLoading[id];
            if (pending) { try { await pending; } catch (_) {} }
            else await new Promise(r => setTimeout(r, 100));
        }
        return STATE.tabStructure && STATE.tabStructure[id];
    }
    function flat(tab, pick) {
        const out = [];
        tab.sub_abas.forEach((s, si) => s.categorias.forEach((c, ci) => {
            if (!pick || pick(s, c, si, ci)) c.artigos.forEach(a => out.push(a));
        }));
        return out;
    }
    const readIds = () => STATE.readIds || new Set((STATE.readingHistory || []).map(h => h.id));

    async function openItem(id) {
        let item = STATE.globalData && STATE.globalData[id];
        if (!item) {
            await Promise.all(Object.values(STATE._tabLoading || {}));
            item = STATE.globalData && STATE.globalData[id];
        }
        if (!item || typeof openModal !== 'function') return;
        openingFromHome = true;
        try { openModal(-1, item); } finally { setTimeout(() => { openingFromHome = false; }, 0); }
    }

    /* ---------- Estrutura ---------- */
    function build() {
        if (built) return;
        const view = $('homeView');
        if (!view) return;
        built = true;
        view.innerHTML =
            '<div class="hv-size" role="group" aria-label="Tamanho do texto">' +
                '<button type="button" class="read-tools-btn" aria-label="Diminuir tamanho do texto" onclick="changeTextSize(-2)">A<span aria-hidden="true">−</span></button>' +
                '<span class="read-tools-label">Tamanho do texto</span>' +
                '<button type="button" class="read-tools-btn read-tools-btn-lg" aria-label="Aumentar tamanho do texto" onclick="changeTextSize(2)">A<span aria-hidden="true">+</span></button>' +
            '</div>' +
            '<section class="hv-hero" id="hvHero"></section>' +
            '<section class="hv-oband" id="hvOrient" aria-label="Orientações"></section>' +
            '<div class="hv-duo">' +
                '<section class="hv-panel" aria-labelledby="hvDayLabel">' +
                    '<p class="hv-eyebrow" id="hvDayLabel">Pergunta do fiel</p>' +
                    '<div id="hvDay"><span class="hv-skeleton">…</span></div>' +
                '</section>' +
                '<section class="hv-panel" aria-labelledby="hvPtsH">' +
                    '<p class="hv-eyebrow">Filtrar por purificação</p>' +
                    '<h2 id="hvPtsH">Pontos de Johrei</h2>' +
                    '<div class="hv-field">' +
                        '<input id="hvCondInput" type="search" autocomplete="off" placeholder="Buscar condição..." aria-label="Buscar condição">' +
                        '<ul id="hvCondSugg" class="hv-sugg" hidden></ul>' +
                    '</div>' +
                    '<div class="hv-quick" id="hvCondQuick"></div>' +
                    '<div id="hvCondResult" aria-live="polite"></div>' +
                    '<p class="hv-count" id="hvCondCount"></p>' +
                '</section>' +
            '</div>' +
            '<div class="hv-strip" id="hvStrip"></div>' +
            '<div class="hv-sec"><h2>Estudo do Ponto Focal</h2><p class="hv-total" id="hvTotal"></p></div>' +
            '<ol class="hv-trail" id="hvTrail"><li class="hv-step"><div class="hv-step-btn hv-skeleton">…</div></li></ol>';

        view.addEventListener('click', onClick);
        initOrient();
        initAttend();
        initStudy();
    }

    // Estatística anônima: qual parte da tela inicial foi usada (só o bloco e a
    // ação, nunca o que a pessoa digitou). Lida no admin, aba "Antes e depois".
    const BLOCOS = { hvHero: 'frase', hvOrient: 'orientacoes', hvDay: 'pergunta', hvStrip: 'historico', hvTrail: 'estudo' };
    function trackBlock(el) {
        if (typeof window.mioshieTrack !== 'function') return;
        const box = el.closest('#hvHero, #hvOrient, #hvDay, #hvStrip, #hvTrail');
        const bloco = box ? BLOCOS[box.id] : el.closest('.hv-size') ? 'tamanho_texto' : 'pontos';
        try { window.mioshieTrack('cta', { label: 'home', bloco, acao: el.dataset.hv || 'tamanho' }); } catch (_) {}
    }

    function onClick(e) {
        const el = e.target.closest('[data-hv], .read-tools-btn');
        if (!el) return;
        trackBlock(el); // antes da ação: ela pode redesenhar o bloco
        const act = el.dataset.hv;
        if (act === 'item') { e.preventDefault(); openItem(el.dataset.id); }
        else if (act === 'reveal') renderDay(true);
        else if (act === 'next') { dayIdx = (dayIdx + 1) % dayPool.length; renderDay(false); }
        else if (act === 'cond') showCond(conds[+el.dataset.i]);
        else if (act === 'map') openOnMap(el.dataset.key);
        else if (act === 'step') toggleStep(el);
        else if (act === 'all') openSection(+el.dataset.i);
        else if (act === 'listen') listenCulto();
        else if (act === 'culto') { if (typeof window.openCultoMensal === 'function') window.openCultoMensal(); clearNewPill(); }
        else if (act === 'finados') { if (typeof window.openCultoFinados === 'function') window.openCultoFinados(); }
    }

    /* ---------- Orientações ---------- */
    async function initOrient() {
        const getText = f => fetch(dataUrl(f)).then(r => r.ok ? r.text() : '').catch(() => '');
        const [md, fin] = await Promise.all([getText('culto_mensal_atual.md'), getText('culto_finados_atual.md')]);
        if (!md) return;
        // Título, salmo e, quando a orientação cita um poema de Meishu-Sama,
        // o próprio poema com a frase que o introduz no texto.
        const paras = md.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
        const first = md.split('\n')[0].trim();
        const salmo = /^Salmo/i.test(paras[1] || '') ? paras[1] : '';
        const pi = paras.findIndex((p, i) => /poema de Meishu/i.test(p) && p.length < 80 && /^[“"]/.test(paras[i + 1] || ''));
        let seen = null;
        try { seen = localStorage.getItem('cultoMensalLastSeen'); } catch (_) {}
        const finTitle = (fin || '').split('\n')[0].trim();
        $('hvOrient').innerHTML =
            '<div>' +
                '<p class="hv-eyebrow">Orientação do Mês' + (seen !== first ? '<span class="hv-pill" id="hvNewPill">novo</span>' : '') + '</p>' +
                '<h2>' + esc(first) + '</h2>' +
                (salmo ? '<p class="hv-salmo">' + esc(salmo) + '</p>' : '') +
                (pi >= 0 ? '<p class="hv-poem"><small>' + esc(paras[pi]) + '</small><q>' + esc(paras[pi + 1]) + '</q></p>' : '') +
            '</div>' +
            '<div class="hv-acts">' +
                '<button type="button" class="hv-play" data-hv="listen" data-track="culto_mensal_open">' +
                    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Ouvir orientação</button>' +
                '<button type="button" class="hv-row" data-hv="culto" data-track="culto_mensal_open">Orientação do Culto Mensal<small>→</small></button>' +
                (finTitle ? '<button type="button" class="hv-row" data-hv="finados" data-track="culto_finados_open">' + esc(finTitle) + '<small>→</small></button>' : '') +
            '</div>';
    }
    function clearNewPill() { const p = $('hvNewPill'); if (p) p.remove(); }

    // Abre a orientação no leitor do culto (texto + acompanhamento) e já toca.
    async function listenCulto() {
        if (typeof window.openCultoMensal !== 'function') return;
        clearNewPill();
        await window.openCultoMensal();
        const bar = $('cultoMensalAudioBar');
        if (bar && bar.hidden && typeof window.toggleCultoMensalAudio === 'function') window.toggleCultoMensalAudio();
        const audio = $('cultoMensalAudioEl');
        if (audio) { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
    }

    /* ---------- Pergunta do fiel ---------- */
    let dayPool = [], dayIdx = 0;

    // Separa a pergunta do fiel da resposta de Meishu-Sama, nos dois formatos dos dados.
    function parseQA(a) {
        const b = body(a).replace(/　/g, ' ');
        const m = b.match(/\*\*\(Pergunta\)\*\*\s*([\s\S]+?)\n+\s*\*\*\(Meishu-sama\)\*\*\s*([\s\S]+)/) ||
            b.match(/Pergunta do fiel\s*\n?([\s\S]+?)\n+\s*(?:Resposta|Ensinamento|Orientação) de Meishu-[Ss]ama\s*\n?([\s\S]+)/);
        if (!m) return null;
        const q = m[1].trim().replace(/^["“]|["”]$/g, '');
        const ans = m[2].replace(/\s*-{3,}\s*$/, '').trim();
        return q && ans ? { q, ans } : null;
    }
    function dayOfYear() {
        const n = new Date();
        return Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 864e5);
    }
    function renderDay(open) {
        const a = dayPool[dayIdx];
        const box = $('hvDay');
        if (!a || !box) { if (box) box.innerHTML = ''; return; }
        const qa = a._qa;
        box.innerHTML =
            '<p class="hv-q' + (qa.q.length > 150 ? ' is-long' : '') + '">' + esc(qa.q) + '</p>' +
            (open
                ? '<div class="hv-ans"><p class="hv-eyebrow">Resposta de Meishu-Sama</p>' +
                    '<div class="hv-body">' + formatBody(qa.ans) + '</div>' +
                    (a.fonte ? '<p class="hv-src">' + esc(a.fonte) + '</p>' : '') + '</div>'
                : '<button type="button" class="hv-reveal" data-hv="reveal">Resposta de Meishu-Sama</button>') +
            '<div class="hv-foot">' +
                (open ? '<a class="hv-link" href="?id=' + encodeURIComponent(a.id) + '" data-hv="item" data-id="' + esc(a.id) + '">' + esc(title(a)) + ' →</a>' : '') +
                '<span class="hv-spacer"></span>' +
                '<button type="button" class="hv-ghost" data-hv="next">Próxima</button>' +
            '</div>';
    }

    /* ---------- Pontos de Johrei ---------- */
    let conds = [], suggOn = -1;

    function showCond(c) {
        if (!c) return;
        // Mesmo evento do mapa (guide.js): consultar aqui também é consultar os pontos.
        // O nome da condição não vai no evento (que leva o identificador do
        // aparelho); é somado à parte, sem identificador.
        if (typeof window.mioshieTrack === 'function') {
            try { window.mioshieTrack('cta', { label: 'focal_point', points: (c.focal_points || []).length, origem: 'home' }); } catch (_) {}
        }
        if (typeof window.mioshieCountCondition === 'function') {
            try { window.mioshieCountCondition(c.label, 'home'); } catch (_) {}
        }
        const quote = plain((c.trecho_meishu || '').replace(/\*\*\[Pontos de Johrei\]\*\*/i, ''));
        $('hvCondResult').innerHTML =
            '<div class="hv-result">' +
                '<h3>' + esc(c.label) + '</h3>' +
                '<ul class="hv-pts" aria-label="Pontos de Johrei">' + (c.focal_points || []).map(p => '<li>' + esc(p.label) + '</li>').join('') + '</ul>' +
                (quote ? '<p class="hv-quote">' + esc(quote) + '</p>' : '') +
                '<a class="hv-link" data-hv="map" data-key="' + esc(c.key) + '" href="#">Mapa Interativo →</a>' +
            '</div>';
        $('hvCondSugg').hidden = true;
        $('hvCondInput').value = c.label;
    }
    function suggest() {
        const q = norm($('hvCondInput').value.trim());
        const ul = $('hvCondSugg');
        suggOn = -1;
        if (!q) { ul.hidden = true; return; }
        const hits = conds.filter(c => norm(c.label).includes(q))
            .sort((a, b) => norm(a.label).indexOf(q) - norm(b.label).indexOf(q) || a.label.localeCompare(b.label, 'pt')).slice(0, 8);
        ul.innerHTML = hits.length
            ? hits.map(c => '<li><button type="button" data-hv="cond" data-i="' + conds.indexOf(c) + '">' + esc(c.label) + '</button></li>').join('')
            : '<li class="hv-none">Nenhum resultado</li>';
        ul.hidden = false;
    }
    async function initAttend() {
        let guia = null;
        try { guia = await fetch(dataUrl('guia_atendimento.json')).then(r => r.ok ? r.json() : null); } catch (_) {}
        if (!guia) return;
        conds = Object.keys(guia).map(k => Object.assign({ key: k }, guia[k])).filter(c => c.label && (c.focal_points || []).length);
        $('hvCondCount').textContent = conds.length + ' condições';
        $('hvCondQuick').innerHTML = QUICK.map(l => conds.find(c => norm(c.label) === norm(l))).filter(Boolean)
            .map(c => '<button type="button" class="hv-chip" data-hv="cond" data-i="' + conds.indexOf(c) + '">' + esc(c.label) + '</button>').join('');
        const input = $('hvCondInput');
        input.addEventListener('input', suggest);
        input.addEventListener('keydown', e => {
            const btns = [...$('hvCondSugg').querySelectorAll('button')];
            if (e.key === 'Escape') { $('hvCondSugg').hidden = true; return; }
            if (!btns.length || $('hvCondSugg').hidden) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                suggOn = (suggOn + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
                btns.forEach((b, i) => b.classList.toggle('is-on', i === suggOn));
                btns[suggOn].scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                btns[Math.max(0, suggOn)].click();
            }
        });
        document.addEventListener('click', e => { if (!e.target.closest('.hv-field')) { const u = $('hvCondSugg'); if (u) u.hidden = true; } });
    }
    // Abre o Mapa Interativo já com a condição selecionada.
    async function openOnMap(key) {
        if (typeof setTab !== 'function') return;
        await setTab('mapa');
        try {
            if (typeof window.loadGuia === 'function') await window.loadGuia();
            if (typeof window.selectConditionGuide === 'function') window.selectConditionGuide(key);
        } catch (_) {}
        window.scrollTo(0, 0);
    }

    /* ---------- Histórico ---------- */
    function since(t) {
        const d = Math.floor((Date.now() - t) / 864e5);
        return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias';
    }
    function nextAfter(id) {
        const read = readIds();
        for (const t of Object.values(STATE.tabStructure || {})) {
            if (!t || !t.sub_abas) continue;
            const all = flat(t);
            const i = all.findIndex(a => a.id === id);
            if (i >= 0) return all.slice(i + 1).find(a => !read.has(a.id)) || null;
        }
        return null;
    }
    function refreshHistory() {
        const el = $('hvStrip');
        if (!el) return;
        const h = (STATE.readingHistory || []).slice(0, 4);
        // Onde a pessoa parou: o artigo seguinte ao último lido, na mesma seção.
        const nx = h.length ? nextAfter(h[0].id) : null;
        el.innerHTML = h.length
            ? '<section class="hv-panel"><p class="hv-eyebrow">Histórico</p>' +
                (nx ? '<a class="hv-cont" href="?id=' + encodeURIComponent(nx.id) + '" data-hv="item" data-id="' + esc(nx.id) + '">' +
                    '<small>Próximo artigo</small><span>' + esc(title(nx)) + '</span><i aria-hidden="true">→</i></a>' : '') +
                '<ul class="hv-list">' +
                h.map(x => '<li><a href="?id=' + encodeURIComponent(x.id) + '" data-hv="item" data-id="' + esc(x.id) + '">' + esc(x.title) +
                    '<small>' + since(x.time) + '</small></a></li>').join('') + '</ul></section>'
            : '';
        refreshProgress();
        refreshTotal();
    }

    /* ---------- Estudo do Ponto Focal ---------- */
    let steps = [];

    // "x lidos · N ensinamentos": o total só é mostrado depois que todas as abas carregaram.
    let totalReady = false;
    function refreshTotal() {
        const el = $('hvTotal');
        if (!el || !totalReady) return;
        const ids = Object.keys(STATE.globalData || {});
        const read = readIds();
        const n = ids.filter(id => read.has(id)).length;
        el.textContent = (n ? n.toLocaleString('pt-BR') + ' lido' + (n !== 1 ? 's' : '') + ' · ' : '') + ids.length.toLocaleString('pt-BR') + ' ensinamentos';
    }
    Promise.resolve().then(async () => {
        for (let i = 0; i < 100 && !(STATE._tabLoading && Object.keys(STATE._tabLoading).length); i++) await new Promise(r => setTimeout(r, 100));
        try { await Promise.all(Object.values(STATE._tabLoading || {})); } catch (_) {}
        totalReady = true; refreshHistory();
    });

    function stepMeta(s) {
        const read = readIds();
        const total = s.items.length;
        const n = s.items.filter(a => read.has(a.id)).length;
        return { total, n, pct: total ? Math.round(n / total * 100) : 0 };
    }
    function refreshProgress() {
        const read = readIds();
        steps.forEach((s, i) => {
            const li = document.querySelector('.hv-step[data-i="' + i + '"]');
            if (!li) return;
            const m = stepMeta(s);
            li.classList.toggle('is-done', !!m.total && m.n === m.total);
            const c = li.querySelector('.hv-step-count'); if (c) c.textContent = m.n + ' / ' + m.total;
            const b = li.querySelector('.hv-bar i'); if (b) b.style.width = m.pct + '%';
            li.querySelectorAll('.hv-art').forEach(a => a.classList.toggle('is-read', read.has(a.dataset.id)));
        });
    }
    function toggleStep(btn) {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        const b = $(btn.getAttribute('aria-controls'));
        if (b) b.hidden = open;
    }
    // "Todos": leva para a seção correspondente na lista do site.
    async function openSection(i) {
        const s = steps[i];
        if (!s || typeof setTab !== 'function') return;
        await setTab(s.tab);
        if (s.categoria && typeof setCategoriaFilter === 'function') setCategoriaFilter(s.categoria);
        else if (s.subs && s.subs.length === 1 && typeof setSubAbaFilter === 'function') setSubAbaFilter(s.subs[0]);
        window.scrollTo(0, 0);
    }

    async function initStudy() {
        const [pratica, fund, aprof] = await Promise.all([whenTab('pratica'), whenTab('fundamentos'), whenTab('estudo_aprofundado')]);
        if (!pratica || !fund || !aprof) { $('hvDay').innerHTML = ''; $('hvTrail').innerHTML = ''; return; }

        const byId = {};
        [pratica, fund, aprof].forEach(t => flat(t).forEach(a => { if (!byId[a.id]) byId[a.id] = a; }));
        const literal = (id, q) => !!byId[id] && body(byId[id]).includes(q);

        // Abertura: na primeira visita, a frase da metralhadora; depois que a
        // pessoa já leu algo, uma frase de um ensinamento que ela ainda não abriu.
        const hq = (STATE.readIds && STATE.readIds.size && typeof pickMeishuQuote === 'function') ? pickMeishuQuote('home', []) : null;
        if (hq && hq.id !== HERO.from) {
            $('hvHero').innerHTML =
                '<blockquote>“' + esc(hq.text) + '”</blockquote>' +
                '<a class="hv-link hv-more" href="?id=' + encodeURIComponent(hq.id) + '" data-hv="item" data-id="' + esc(hq.id) + '">' + esc(title(hq.item)) + ' →</a>';
        } else if (literal(HERO.from, HERO.quote)) {
            $('hvHero').innerHTML =
                '<blockquote>“' + esc(HERO.quote) + '”</blockquote>' +
                (literal(HERO.from, HERO.lead) ? '<p class="hv-lead">“' + esc(HERO.lead) + '”</p>' : '') +
                '<a class="hv-link hv-more" href="?id=' + HERO.from + '" data-hv="item" data-id="' + HERO.from + '">' + esc(title(byId[HERO.from])) + ' →</a>';
        }

        // Pergunta do fiel: perguntas de fiéis com resposta de Meishu-Sama
        // (prática + fundamentos do ponto vital), uma por dia.
        const praticaQA = flat(pratica, (s, c, si, ci) => ci === 1 || ci === 2);
        const pvFund = flat(aprof, s => s.id === 'fundamentos');
        dayPool = praticaQA.concat(pvFund).filter(a => {
            a._qa = parseQA(a);
            return a._qa && a._qa.q.length < 420 && words(a) <= 320;
        });
        dayIdx = dayPool.length ? dayOfYear() % dayPool.length : 0;
        renderDay(false);

        // Etapas: títulos = nomes das seções nos dados.
        const tabs = { pratica, fundamentos: fund, estudo_aprofundado: aprof };
        steps = STEPS.map(def => {
            const t = tabs[def.tab];
            let items, name, categoria = null;
            if (def.cat != null) {
                const c = t.sub_abas[0].categorias[def.cat] || { artigos: [] };
                items = c.artigos; categoria = c.titulo || null;
                name = (c.titulo || '').replace(/^[IVX]+\.\s*/, '');
            } else if (def.subs) {
                const subs = t.sub_abas.filter(s => def.subs.includes(s.id));
                items = flat(t, s => def.subs.includes(s.id));
                name = subs.map(s => s.titulo).join(' · ');
            } else {
                items = flat(t); name = t.aba || '';
            }
            return { tab: def.tab, subs: def.subs, categoria, items, name, src: literal(def.from, def.quote) ? byId[def.from] : null, quote: def.quote };
        }).filter(s => s.items.length);

        const read = readIds();
        $('hvTrail').innerHTML = steps.map((s, i) => {
            const m = stepMeta(s);
            const mins = s.items.reduce((n, a) => n + minutes(a), 0);
            const shown = s.items.slice(0, 5);
            return '<li class="hv-step' + (m.total && m.n === m.total ? ' is-done' : '') + '" data-i="' + i + '">' +
                '<button type="button" class="hv-step-btn" data-hv="step" aria-expanded="' + (i === 0) + '" aria-controls="hvStep' + i + '">' +
                    '<span class="hv-num">' + (i + 1) + '</span>' +
                    '<span><span class="hv-step-t">' + esc(s.name) + '</span>' +
                        (s.src ? '<span class="hv-step-d">“' + esc(s.quote) + '”</span>' : '') + '</span>' +
                    '<span class="hv-step-m"><span class="hv-step-count">' + m.n + ' / ' + m.total + '</span> · ' + fmtMin(mins) +
                        '<span class="hv-bar"><i style="width:' + m.pct + '%"></i></span></span>' +
                '</button>' +
                '<div class="hv-step-body" id="hvStep' + i + '"' + (i === 0 ? '' : ' hidden') + '>' +
                    (s.src && !shown.some(a => a.id === s.src.id) ? '<a class="hv-link hv-from" href="?id=' + encodeURIComponent(s.src.id) + '" data-hv="item" data-id="' + esc(s.src.id) + '">' + esc(title(s.src)) + ' →</a>' : '') +
                    shown.map(a => '<a class="hv-art' + (read.has(a.id) ? ' is-read' : '') + '" href="?id=' + encodeURIComponent(a.id) + '" data-hv="item" data-id="' + esc(a.id) + '">' +
                        '<span class="hv-art-t">' + esc(title(a)) + '</span>' +
                        '<span class="hv-art-m">' + minutes(a) + ' min</span>' +
                        '<span class="hv-art-x">' + esc(excerpt(a, 170)) + '</span></a>').join('') +
                    (m.total > shown.length ? '<button type="button" class="hv-link hv-all" data-hv="all" data-i="' + i + '">Todos (' + m.total + ') →</button>' : '') +
                '</div></li>';
        }).join('');
    }

    /* ---------- Início ---------- */
    // Ao fechar o leitor, atualiza histórico e progresso se a home estiver à vista.
    const _closeModal = window.closeModal;
    if (typeof _closeModal === 'function') {
        window.closeModal = function () {
            const r = _closeModal.apply(this, arguments);
            if (STATE.homeOpen) setTimeout(refreshHistory, 50);
            return r;
        };
    }

    // Abre no carregamento, a não ser que a URL aponte para um artigo.
    const params = new URLSearchParams(location.search);
    if (!params.get('id') && !params.get('item')) {
        STATE.homeOpen = true;
        document.body.classList.add('home-open');
        const view = $('homeView');
        if (view) view.hidden = false;
        build();
        refreshHistory();
    }
})();
