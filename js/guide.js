// ── Guia de Atendimento — integração com o mapa corporal ──────────────────
// Usa a barra lateral existente para listar condições (88 verificadas).
// Ao selecionar uma condição:
//   1. Ilumina os pontos vitais no diagrama do corpo
//   2. Mostra a citação de Meishu-Sama
//   3. Filtra os ensinamentos relacionados abaixo do mapa

let GUIA = null;
let guiaConditions = [];
let activeConditionKey = null;
let SYNONYMS_PT = null;
let _cardObserver = null;

// Disclaimer "Os pontos indicados são regiões aproximadas" only makes sense
// when there's an active selection. The block defaults to hidden in the body
// map template; this helper toggles it on selection changes.
window.updateMapDisclaimerVisibility = function() {
    // No-op: o disclaimer agora é uma nota discreta sempre visível abaixo do
    // mapa (com modal sob demanda). A função existe só para os call-sites
    // antigos não falharem. O observer ainda precisa ser religado se a
    // condição ativa permanecer após uma rebuild de DOM.
    if (activeConditionKey) startCardObserver();
};

function updateScrollChevron(visible) {
    const btn = document.getElementById('scrollToCardBtn');
    if (!btn) return;
    if (visible) {
        btn.classList.remove('hidden');
        requestAnimationFrame(() => btn.classList.replace('opacity-0', 'opacity-100'));
    } else {
        btn.classList.replace('opacity-100', 'opacity-0');
        setTimeout(() => btn.classList.add('hidden'), 200);
    }
}

function startCardObserver() {
    if (typeof IntersectionObserver === 'undefined') return;
    if (_cardObserver) {
        _cardObserver.disconnect();
        _cardObserver = null;
    }
    const panel = document.getElementById('contextPanel');
    if (!panel) return;
    _cardObserver = new IntersectionObserver(
        ([entry]) => updateScrollChevron(!entry.isIntersecting),
        { threshold: 0.1 }
    );
    _cardObserver.observe(panel);
}

window.scrollToConditionCard = function() {
    // "Ver pontos" deve mostrar o mapa com os pontos focais acesos, não a
    // citação que vem depois — scroll para o container dos mapas.
    const target = document.getElementById('bodyMapContainer')
                || document.getElementById('contextPanel');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    updateScrollChevron(false);
};

async function loadGuia() {
    if (GUIA) return GUIA;
    try {
        const res = await fetch(window.guiaDataUrl('guia_atendimento.json'));
        GUIA = await res.json();
        guiaConditions = Object.values(GUIA).sort((a, b) =>
            a.label.localeCompare(b.label, 'pt'));
        // Invalida cache de regiões — agora usamos contagem por GUIA.
        _topRegionsCache = null;
        // Re-render body map now that GUIA is loaded so points with 0 conditions are hidden.
        // Only re-render if no condition is already selected (avoids clearing citation panel).
        if (typeof STATE !== 'undefined' && STATE.activeTab === 'mapa' &&
            typeof renderBodyMapViews === 'function' && !activeConditionKey) {
            renderBodyMapViews();
        }
        return GUIA;
    } catch (e) {
        console.warn('Guia de atendimento não carregado:', e);
        return null;
    }
}

async function loadSynonyms() {
    if (SYNONYMS_PT) return SYNONYMS_PT;
    try {
        const res = await fetch(window.guiaDataUrl('synonyms_pt.json'));
        const raw = await res.json();
        SYNONYMS_PT = {};
        for (const [k, v] of Object.entries(raw)) {
            if (k.startsWith('_')) continue;
            SYNONYMS_PT[k] = v;
        }
    } catch (e) {
        console.warn('Sinônimos PT não carregados:', e);
        SYNONYMS_PT = {};
    }
    return SYNONYMS_PT;
}

// Lookup: takes a normalized query, returns { synonym, canonical } or null.
// Uses bidirectional substring match so partial typing works ("tont" finds
// "tontura" → "vertigem"). Min length 3 prevents premature matches like
// "av" → "avc". Stops at first hit, which is fine because the dictionary
// is small and curated 1:1.
function resolveSynonym(qNorm) {
    if (!SYNONYMS_PT || !qNorm || qNorm.length < 3) return null;
    for (const [syn, canonical] of Object.entries(SYNONYMS_PT)) {
        if (syn.includes(qNorm) || qNorm.includes(syn)) {
            return { synonym: syn, canonical };
        }
    }
    return null;
}

// ── Generate condition list HTML for sidebar ───────────────────────────────
window.generateConditionOptions = function(filter) {
    if (!guiaConditions.length) {
        // Return placeholder; will be updated after async load
        loadGuia().then(() => {
            const sidebar = document.getElementById('bodyPointSidebarList');
            const modal   = document.getElementById('filterModalList');
            const html = window.generateConditionOptions();
            if (sidebar) sidebar.innerHTML = `
                <div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>
                ${html}`;
            if (modal) modal.innerHTML = `
                <div class="px-6 py-4 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:text-black" onclick="clearConditionGuide();closeBodyFilterModal()">— Todas as condições —</div>
                ${html}`;
        });
        return '<div class="px-5 py-4 text-xs text-gray-400 text-center">Carregando...</div>';
    }

    const q = normalize(filter);
    const synHit = q ? resolveSynonym(q) : null;
    const synCanonical = synHit ? normalize(synHit.canonical) : null;

    const list = q
        ? guiaConditions.filter(c => {
            const ln = normalize(c.label);
            return ln.includes(q) || (synCanonical && ln.includes(synCanonical));
        })
        : guiaConditions;

    if (q && list.length === 0) {
        const safeQ = escHtml(filter || '');
        return `<div class="px-5 py-8 text-center text-sm text-gray-400">
            Nenhuma condição para «${safeQ}»
            <button onclick="['guiaSidebarSearch','guiaModalSearch'].forEach(id=>{var el=document.getElementById(id);if(el)el.value='';});filterGuiaSidebar('')"
                class="block mx-auto mt-2 text-xs underline cursor-pointer">
                limpar busca
            </button>
        </div>`;
    }

    // Synonym hint: when the user typed lay terminology, surface the canonical
    // doctrinal term so the ministrant learns Meishu-Sama's vocabulary.
    const synHintHtml = synHit ? `
        <div style="padding:9px 20px;background:rgba(184,134,11,.07);
            border-bottom:1px solid rgba(184,134,11,.25);
            font-size:12.5px;color:#7a5500;line-height:1.45">
            Mostrando <b style="text-transform:uppercase;letter-spacing:.04em">${escHtml(synHit.canonical)}</b>
            <span style="opacity:.75">· você digitou "${escHtml(synHit.synonym)}"</span>
        </div>` : '';

    return synHintHtml + list.map(c => {
        const isActive = c.key === activeConditionKey;
        return `<div class="px-5 py-3 cursor-pointer text-sm border-b border-gray-100 dark:border-gray-800 last:border-0 transition-all
            ${isActive
                ? 'bg-gray-100 text-black border-l-2 border-amber-500 dark:bg-[#222] dark:text-white dark:border-amber-500 font-semibold'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] hover:text-black dark:hover:text-white'}"
            onclick="selectConditionGuide('${escapeAttr(c.key)}');${isActive ? '' : ''}">
            ${escHtml(c.label)}
            <span class="text-[11px] ml-1 opacity-60">${c.focal_points.length}pts</span>
        </div>`;
    }).join('');
};

// ── Filter sidebar to only conditions that include a given map point ──────
let _activePointFilter = null; // pointId currently filtering the sidebar

// Renderiza a lista filtrada de condições na sidebar (e no modal mobile) com
// um cabeçalho de contexto. Fonte única de markup para os dois caminhos de
// filtro: clique num ponto do corpo (filterSidebarByPoint) e clique numa
// região do painel (selectRegionGuide).
function renderSidebarConditionList(matched, displayName, emptyMsg) {
    const header = `
        <div class="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                ${matched.length === 1 ? '1 purificação' : matched.length + ' purificações'} — ${escHtml(displayName)}
            </span>
            <button onclick="clearBodyPointSidebarFilter()" class="text-[10px] text-amber-600 dark:text-amber-400 underline hover:no-underline">ver todas</button>
        </div>`;

    const itemsHtml = matched.length === 0
        ? `<div class="px-5 py-6 text-xs text-gray-400 text-center">${escHtml(emptyMsg || 'Nenhuma condição mapeada.')}</div>`
        : matched.map(c => {
            const isActive = c.key === activeConditionKey;
            return `<div class="px-5 py-3 cursor-pointer text-sm border-b border-gray-100 dark:border-gray-800 last:border-0 transition-all
                ${isActive
                    ? 'bg-gray-100 text-black border-l-2 border-amber-500 dark:bg-[#222] dark:text-white dark:border-amber-500 font-semibold'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] hover:text-black dark:hover:text-white'}"
                onclick="selectConditionGuide('${escapeAttr(c.key)}')">
                ${escHtml(c.label)}
                <span class="text-[11px] ml-1 opacity-60">${c.focal_points.length}pts</span>
            </div>`;
        }).join('');

    const sidebar = document.getElementById('bodyPointSidebarList');
    if (sidebar) sidebar.innerHTML = header + itemsHtml;
    const mlist = document.getElementById('filterModalList');
    if (mlist) mlist.innerHTML = header + itemsHtml;
}

// Esconde lista de artigos + citação enquanto o usuário ainda não escolheu uma
// condição específica (compartilhado pelos dois caminhos de filtro).
function _resetGuideContentAfterFilter() {
    const contentList = document.getElementById('contentList');
    if (contentList) contentList.classList.add('hidden');
    const citPanel = document.getElementById('guideCitationPanel');
    if (citPanel) { citPanel.style.display = 'none'; citPanel.innerHTML = ''; }
    hideMapResultsHeader();
}

window.filterSidebarByPoint = function(pointId, pointName) {
    if (!GUIA) { loadGuia().then(() => window.filterSidebarByPoint(pointId, pointName)); return; }

    _activePointFilter = pointId;

    const matched = guiaConditions.filter(c => c.map_points && c.map_points.includes(pointId));
    renderSidebarConditionList(matched, pointName || pointId, 'Nenhuma condição mapeada para este ponto.');

    // Highlight point on map (visual feedback only)
    STATE.selectedBodyPoint = pointId;
    if (typeof updatePointsVisual === 'function') updatePointsVisual();

    _resetGuideContentAfterFilter();

    // Mobile: nothing to do here — body points are hidden on mobile/mapa and
    // navigation is driven by the purificações list, not point clicks.
};

// Clique numa região do painel "Filtrar por Região do Corpo". Diferente de
// filterSidebarByPoint (que filtra por UM ponto SVG): aqui filtramos pelas
// condições que listam ESTA região (`part`) como ponto focal — assim a
// contagem da sidebar bate exatamente com a contagem mostrada no painel — e
// acendemos TODOS os pontos canônicos da região, não só o primeiro.
window.selectRegionGuide = function(part) {
    if (!GUIA) { loadGuia().then(() => window.selectRegionGuide(part)); return; }

    _activePointFilter = null;

    const ids = PARTE_TO_POINTS[part] || [];
    const matched = guiaConditions.filter(c =>
        (c.focal_points || []).some(fp => fp.part === part));
    // Rótulo de exibição vem do próprio dado (focal_points carrega label).
    const fpHit = matched.length
        ? matched[0].focal_points.find(fp => fp.part === part)
        : null;
    const displayName = (fpHit && fpHit.label) || part.replace('parte:', '').replace(/_/g, ' ');

    renderSidebarConditionList(matched, displayName, 'Nenhuma condição mapeada para esta região.');

    // Acende exatamente os pontos desta região no mapa — exceto os pontos
    // "não localizáveis" (mãos/pernas/pés → 'membros'), que não têm posição
    // anatômica real na ilustração. Para essas regiões filtramos a lista mas
    // NÃO piscamos nada: piscar o ponto genérico perto da perna ao clicar em
    // "Mãos" confunde o usuário.
    const visibleIds = ids.filter(id => !NON_LOCATABLE_POINTS.has(id));
    STATE.selectedBodyPoint = visibleIds.join(',');
    if (typeof updatePointsVisual === 'function') updatePointsVisual();

    _resetGuideContentAfterFilter();
};

window.clearBodyPointSidebarFilter = function() {
    _activePointFilter = null;
    STATE.selectedBodyPoint = '';
    if (typeof updatePointsVisual === 'function') updatePointsVisual();
    const sidebar = document.getElementById('bodyPointSidebarList');
    if (sidebar) sidebar.innerHTML = `
        <div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>
        ${window.generateConditionOptions()}`;
    const mlist = document.getElementById('filterModalList');
    if (mlist) mlist.innerHTML = `
        <div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>
        ${window.generateConditionOptions()}`;
};

// ── Live search filter in sidebar ──────────────────────────────────────────
window.filterGuiaSidebar = function(q) {
    const list = document.getElementById('bodyPointSidebarList');
    const mlist = document.getElementById('filterModalList');
    const html = window.generateConditionOptions(q);
    const prefix = `<div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>`;
    if (list) list.innerHTML = prefix + html;
    if (mlist) mlist.innerHTML = prefix + html;
};

// ── Determine which body-map views contain at least one of these point ids ─
// Returns ordered subset of ['front', 'detail', 'back']. Empty mapPoints →
// all views (so the user can still navigate freely).
function viewsWithFocalPoints(mapPoints) {
    if (!mapPoints || !mapPoints.length || typeof BODY_DATA === 'undefined') {
        return ['front', 'detail', 'back'];
    }
    const ids = {
        front: new Set(BODY_DATA.points.front.map(p => p.id)),
        detail: new Set(BODY_DATA.points.detail.map(p => p.id)),
        back: new Set(BODY_DATA.points.back.map(p => p.id))
    };
    const present = new Set();
    mapPoints.forEach(id => {
        if (ids.front.has(id)) present.add('front');
        if (ids.detail.has(id)) present.add('detail');
        if (ids.back.has(id)) present.add('back');
    });
    const ordered = ['front', 'detail', 'back'].filter(v => present.has(v));
    return ordered.length ? ordered : ['front', 'detail', 'back'];
}

// ── Mobile-only: hide tab buttons whose view has no focal point ───────────
// Tablet/desktop are intentionally untouched: the three maps always show
// side-by-side (tabs are `min-[768px]:hidden` already, so toggling them
// here has no visual effect above 768px).
function applyViewFilter(visibleViews) {
    ['front', 'detail', 'back'].forEach(id => {
        const tab = document.getElementById(`tab-${id}`);
        if (tab) tab.classList.toggle('hidden', !visibleViews.includes(id));
    });

    // Auto-switch on mobile if current view has no focal point
    if (window.innerWidth < 768 && visibleViews.length) {
        const current = STATE.currentMobileView || 'front';
        if (!visibleViews.includes(current)
            && typeof switchMobileView === 'function') {
            switchMobileView(visibleViews[0]);
        }
    }
}

// ── Results context banner (appears above article list when filtered) ────────
function showMapResultsHeader(label, count) {
    let header = document.getElementById('mapResultsHeader');
    if (!header) {
        header = document.createElement('div');
        header.id = 'mapResultsHeader';
        const list = document.getElementById('contentList');
        if (list && list.parentNode) {
            list.parentNode.insertBefore(header, list);
        }
    }

    const safeLabel = escHtml(label);
    // Mirror contextPanel exactly: w-full max-w-full px-4 lg:px-8 mx-auto
    header.style.cssText = 'display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:0.5rem;box-sizing:border-box;';
    header.className = 'w-full max-w-full px-4 lg:px-8 mx-auto';
    header.innerHTML = `
        <p style="font-family:'Outfit',sans-serif;margin:0;font-size:13px;font-weight:700;
                  text-transform:uppercase;letter-spacing:0.12em;color:var(--n-muted,#888)">
            Ensinamentos relacionados:
            <span style="color:var(--n-text,#111);font-size:15px;text-transform:none;
                         letter-spacing:0;font-weight:600">${safeLabel}</span>
            <span style="font-size:11px;font-weight:400;opacity:.6">— ${count} resultado${count === 1 ? '' : 's'}</span>
        </p>
        <button onclick="clearConditionGuide()"
                style="font-family:'Outfit',sans-serif;background:none;border:none;cursor:pointer;
                       font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;
                       color:#aaa;white-space:nowrap;padding:0;flex-shrink:0"
                onmouseover="this.style.color='#e00'" onmouseout="this.style.color='#aaa'">
            ✕ Limpar
        </button>
    `;
    header.style.display = 'flex';
}

function hideMapResultsHeader() {
    const header = document.getElementById('mapResultsHeader');
    if (header) header.style.display = 'none';
}

// ── Select a condition ─────────────────────────────────────────────────────
window.selectConditionGuide = function(key) {
    if (!GUIA || !GUIA[key]) return;
    const cond = GUIA[key];
    activeConditionKey = key;

    // Analytics: registra que o usuário consultou os pontos focais de uma
    // condição no mapa interativo. Reusa o event_type `cta` (já permitido em
    // site_events) com label distinto; o admin filtra por
    // props.label === 'focal_point'. Fica só aqui pois esta é a única porta de
    // entrada (sidebar, busca de purificação e cross-links da aba estudo
    // passam todos por selectConditionGuide).
    // O NOME da condição não vai neste evento (ele leva o identificador do
    // aparelho): é somado à parte, sem identificador, por mioshieCountCondition.
    if (typeof window.mioshieTrack === 'function') {
        try {
            window.mioshieTrack('cta', {
                label: 'focal_point',
                points: (cond.focal_points || []).length
            });
        } catch (_) { /* DNT/offline — ignora */ }
    }
    if (typeof window.mioshieCountCondition === 'function') {
        try { window.mioshieCountCondition(cond.label, 'mapa'); } catch (_) { /* ignora */ }
    }

    // 1. Refresh sidebar — show conditions list normally; the active item
    //    will be visually highlighted by generateConditionOptions (isActive).
    const sidebar = document.getElementById('bodyPointSidebarList');
    if (sidebar) {
        sidebar.innerHTML = `
            <div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>
            ${window.generateConditionOptions()}`;
    }

    // 2. Render citation in the context panel below the map
    renderCitationPanel(cond);
    startCardObserver();

    // Brief amber glow on the card — visible on desktop where the card is already in viewport
    const _card = document.getElementById('guideCitationPanel');
    if (_card) {
        _card.style.transition = 'box-shadow 0.1s ease-out';
        _card.style.boxShadow = '0 0 0 3px rgba(245,158,11,0.55)';
        setTimeout(() => { _card.style.boxShadow = ''; }, 700);
    }

    // 3. Visual: highlight points on map
    if (cond.map_points && cond.map_points.length > 0) {
        STATE.selectedBodyPoint = cond.map_points.join(',');
        if (typeof updatePointsVisual === 'function') updatePointsVisual();
    }

    // 3b. Mobile: keep only tabs whose view actually has focal points
    applyViewFilter(viewsWithFocalPoints(cond.map_points));

    // 4. Filter articles by title match (custom logic, bypasses applyFilters)
    STATE.bodyFilter = '';
    const searchTerm = cond.label.replace(/\s*\(.*?\)\s*/g, '').replace(/[–-].*$/, '').trim().toLowerCase();
    const labelLower = cond.label.toLowerCase();

    // Extract meaningful keywords (>3 chars, no stop words) and expand with synonyms
    const STOP = new Set(['para','pela','pelo','pelas','pelos','das','dos','com','nos','nas',
                          'por','uma','que','são','mais','sem','seu','sua','num','numa',
                          'esse','esta','este','essa','pelo','pela','como','quando','onde']);
    const norm = typeof removeAccents === 'function' ? removeAccents : s => s;

    const baseWords = searchTerm.split(/\s+/).filter(w => w.length > 3 && !STOP.has(w));
    const searchSet = new Set(baseWords.map(w => norm(w)));

    // Expand with synonym engine if available
    if (typeof SearchEngine !== 'undefined') {
        baseWords.forEach(w => {
            SearchEngine.getRelatedTerms(w).forEach(t => {
                if (t.length > 3) searchSet.add(norm(t.toLowerCase()));
            });
        });
    }

    const filtered = [];
    Object.entries(STATE.data).forEach(([cat, items]) => {
        if (cat === 'pontos_focais') return; // alias of estudo_detalhado — skip duplicates
        items.forEach(item => {
            const rawTitle = item.title_pt || item.title || '';
            if (!rawTitle) return;
            const title = norm(rawTitle.toLowerCase());
            const exactMatch = title.includes(norm(labelLower)) ||
                               (searchTerm && title.includes(norm(searchTerm)));
            const keywordMatch = [...searchSet].some(kw => kw.length > 3 && title.includes(kw));
            if (exactMatch || keywordMatch) {
                filtered.push({ ...item, _cat: cat });
            }
        });
    });

    STATE.list = filtered;

    const list = document.getElementById('contentList');
    if (list) list.classList.remove('hidden');
    if (typeof renderList === 'function') {
        renderList(filtered, [], STATE.mode, 'mapa');
    }

    // Show context banner above results
    showMapResultsHeader(cond.label, filtered.length);

    // Append "N ensinamentos ↓" scroll hint to citation card now that count is known
    const _citPanel = document.getElementById('guideCitationPanel');
    if (_citPanel && filtered.length > 0) {
        const hint = document.createElement('button');
        hint.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:6px;' +
            'width:100%;margin-top:14px;padding-top:12px;border-top:1px solid #e8e4da;' +
            'background:none;border-left:none;border-right:none;border-bottom:none;cursor:pointer;' +
            'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;' +
            'color:#aaa;font-family:inherit;transition:color .15s;';
        hint.innerHTML = `${filtered.length} ensinamento${filtered.length===1?'':'s'} relacionado${filtered.length===1?'':'s'}` +
            `<svg class="animate-bounce" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
        hint.onmouseover = () => { hint.style.color = '#555'; };
        hint.onmouseout  = () => { hint.style.color = '#aaa'; };
        hint.onclick = () => document.getElementById('contentList')?.scrollIntoView({behavior:'smooth',block:'start'});
        _citPanel.appendChild(hint);
    }

    // Hide regions panel while a condition filter is active
    const regionsPanel = document.getElementById('topRegionsPanel');
    if (regionsPanel) regionsPanel.style.display = 'none';

    // Add contextPanel-matching indent to contentList and resultsBar
    const contentList = document.getElementById('contentList');
    if (contentList) {
        contentList.classList.add('px-4', 'lg:px-8');
        contentList.classList.remove('pt-4', 'md:pt-8');
        contentList.classList.add('pt-0');
    }

    document.querySelectorAll('.search-count').forEach(el => {
        el.textContent = filtered.length + ' Itens';
    });

    if (typeof closeBodyFilterModal === 'function') closeBodyFilterModal();

    // Show inline disclaimer banner (only on condition select, not on body point click)
    const banner = document.getElementById('conditionDisclaimerBanner');
    if (banner) banner.classList.remove('hidden');

    updateMapDisclaimerVisibility();
};

window.clearConditionGuide = function() {
    activeConditionKey = null;
    _activePointFilter = null;

    // Hide inline disclaimer banner
    const banner = document.getElementById('conditionDisclaimerBanner');
    if (banner) banner.classList.add('hidden');

    // Restore all mobile map tabs
    applyViewFilter(['front', 'detail', 'back']);

    // Clear search
    if (typeof STATE !== 'undefined') {
        STATE.searchQuery = '';
        const searchInputs = document.querySelectorAll('#searchInput, #mobileSearchInput, #desktopSearchInput');
        searchInputs.forEach(el => { if (el) el.value = ''; });
        if (typeof applyFilters === 'function') applyFilters();
    }

    // Clear map selection
    if (typeof clearBodyFilter === 'function') clearBodyFilter();

    // Hide context banner
    hideMapResultsHeader();

    // Restore regions panel
    const regionsPanel = document.getElementById('topRegionsPanel');
    if (regionsPanel) regionsPanel.style.display = '';

    // Restore contentList padding
    const contentList = document.getElementById('contentList');
    if (contentList) {
        contentList.classList.remove('px-4', 'lg:px-8', 'pt-0');
        contentList.classList.add('pt-4', 'md:pt-8');
    }

    // Hide citation panel (don't destroy — kept persistent in DOM)
    hideCitationPanel();

    // Reset sidebar
    const sidebar = document.getElementById('bodyPointSidebarList');
    if (sidebar) {
        sidebar.innerHTML = `
            <div class="px-5 py-3 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 hover:text-black" onclick="clearConditionGuide()">— Todas as condições —</div>
            ${window.generateConditionOptions()}`;
    }

    if (_cardObserver) { _cardObserver.disconnect(); _cardObserver = null; }
    updateScrollChevron(false);

    // Update disclaimer visibility now that selection is cleared
    updateMapDisclaimerVisibility();
};

// ── Find and open the teaching linked to a guia condition ─────────────────
window.openGuiaEnsinamento = function(condKey) {
    if (!GUIA || !GUIA[condKey]) return;
    const cond = GUIA[condKey];
    if (!cond.source_file || !STATE.globalData) return;

    // Fast path: explicit article_id set in guia_atendimento.json
    if (cond.article_id && STATE.globalData[cond.article_id]) {
        openRelatedItem(cond.article_id);
        return;
    }

    // Derive article ID prefix from source_file:
    //   pontos_focais_vol01_bilingual.json → 'pontosfocaisvol01'
    //   pontos_focais_vol02_bilingual.json → 'pontosfocaisvol02'
    const volKey = cond.source_file
        .replace('_bilingual.json', '')
        .replace('pontos_focais_', 'pontosfocais')
        .replace(/_/g, '');       // pontosfocaisvol01
    const labelNorm = normalize(cond.label);

    // Try exact title match first, then partial (filter by ID prefix for speed/accuracy)
    let foundItem = null;
    const candidates = Object.values(STATE.globalData).filter(i => (i.id || '').startsWith(volKey));

    for (const item of candidates) {
        const titleNorm = normalize(item.title_pt || item.title || '');
        if (titleNorm === labelNorm) { foundItem = item; break; }
    }
    if (!foundItem) {
        for (const item of candidates) {
            const titleNorm = normalize(item.title_pt || item.title || '');
            if (titleNorm.includes(labelNorm) || labelNorm.includes(titleNorm)) {
                foundItem = item; break;
            }
        }
    }
    // Last resort: search all globalData by title only
    if (!foundItem) {
        for (const item of Object.values(STATE.globalData)) {
            const titleNorm = normalize(item.title_pt || item.title || '');
            if (titleNorm === labelNorm) { foundItem = item; break; }
        }
    }

    if (foundItem) {
        openRelatedItem(foundItem.id);
    } else {
        console.warn('Ensinamento não encontrado para:', condKey, 'volKey:', volKey);
    }
};

// ── Source fidelity badge ─────────────────────────────────────────────────
// Renders a small pill above the focal-points chips attesting that the list
// of vital points came verbatim from a Pontos Focais volume. Defensively
// handles `fonte !== "explicito"` for future entries that may be inferred.
const FONTE_LABELS = {
    'pontos_focais_vol01_bilingual.json': 'Pontos Focais, Vol. 1',
    'pontos_focais_vol02_bilingual.json': 'Pontos Focais, Vol. 2',
};
function fonteLabel(sourceFile) {
    return FONTE_LABELS[sourceFile] ||
        String(sourceFile || '').replace(/_bilingual\.json$/, '').replace(/_/g, ' ');
}
function renderFidelidadeBadge(cond) {
    if (cond.fonte === 'explicito') {
        const src = fonteLabel(cond.source_file);
        return `<span style="display:inline-flex;align-items:center;gap:5px;
            font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;
            font-weight:700;color:#B8860B;
            padding:3px 9px;border:1px solid rgba(184,134,11,.35);
            border-radius:4px;background:rgba(184,134,11,.06);
            white-space:nowrap;">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="3.5"
                stroke-linecap="round" stroke-linejoin="round"
                style="flex-shrink:0"><polyline points="20 6 9 17 4 12"/></svg>
            Citação literal · ${escHtml(src)}
        </span>`;
    }
    return `<span style="display:inline-flex;align-items:center;gap:5px;
        font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;
        font-weight:700;color:#888;
        padding:3px 9px;border:1px solid rgba(0,0,0,.15);
        border-radius:4px;background:rgba(0,0,0,.03);
        white-space:nowrap;">
        ⚠ Por inferência
    </span>`;
}

// ── Citation panel below the maps ──────────────────────────────────────────
function renderCitationPanel(cond) {
    const panel = document.getElementById('guideCitationPanel');
    if (!panel) return;

    // Pílulas: a primeira é o foco principal (filled com texto/superfície
    // contrastantes), as demais são chips secundários sutis. Cores via vars
    // para adaptar a temas escuros (quiet) e claros (paper, calm, focus).
    const pts = cond.focal_points.map((fp, i) =>
        `<span style="display:inline-flex;align-items:center;gap:5px;padding:5px 12px;
             border-radius:14px;font-size:12px;font-weight:600;margin:3px;
             background:${i === 0 ? 'var(--n-text)' : 'var(--n-accent-soft, rgba(0,0,0,.06))'};
             color:${i === 0 ? 'var(--n-bg)' : 'var(--n-text)'};
             border:1px solid ${i === 0 ? 'transparent' : 'var(--n-border)'}">
            <span style="width:6px;height:6px;border-radius:50%;
                background:${i === 0 ? 'var(--n-bg)' : 'var(--n-muted)'}"></span>
            ${escHtml(fp.label)}
        </span>`
    ).join('');

    const trecho = (cond.trecho_meishu || '')
        .replace(/\*\*/g, '').replace(/\[|\]/g, '').trim();

    // Show open-teaching button only if source_file is available
    const hasEnsinamento = !!cond.source_file;
    const openBtnHtml = hasEnsinamento ? `
        <button onclick="openGuiaEnsinamento('${escapeAttr(cond.key)}')"
            title="Abrir ensinamento completo"
            style="display:inline-flex;align-items:center;gap:5px;background:none;
                border:1px solid var(--n-border);border-radius:6px;cursor:pointer;
                font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;
                color:var(--n-muted);padding:4px 10px;transition:all .15s;
                font-family:inherit;margin-top:10px;"
            onmouseover="this.style.color='var(--n-text)';this.style.borderColor='var(--n-border2)'"
            onmouseout="this.style.color='var(--n-muted)';this.style.borderColor='var(--n-border)'">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink:0">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
            Ver ensinamento
        </button>` : '';

    panel.style.cssText = 'padding:20px 24px;border-radius:10px;' +
        'background:var(--n-surface);border:1px solid var(--n-border);display:block;';
    panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
            <div>
                <div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--n-muted);margin-bottom:6px">
                    ${escHtml(cond.label)}
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--n-muted)">
                    <span>${cond.focal_points.length} pontos</span>
                </div>
            </div>
            <button onclick="clearConditionGuide()"
                style="background:none;border:none;cursor:pointer;font-size:20px;color:var(--n-muted);line-height:1">×</button>
        </div>
        <div style="margin-bottom:${trecho ? '14px' : '0'}">${pts}</div>
        ${trecho ? `<div style="border-top:1px solid var(--n-border);padding-top:12px;margin-top:4px;
            font-size:13px;color:var(--n-text);line-height:1.65;font-style:italic;opacity:0.85">
            <span style="font-style:normal;font-size:10px;text-transform:uppercase;
                letter-spacing:.07em;font-weight:700;color:var(--n-muted);display:block;margin-bottom:5px;opacity:1">
                Meishu-Sama</span>
            "${escHtml(trecho)}"
        </div>` : ''}
        ${openBtnHtml}`;
}

function hideCitationPanel() {
    const panel = document.getElementById('guideCitationPanel');
    if (panel) {
        panel.style.display = 'none';
        panel.innerHTML = '';
    }
}

// ── Top regions panel — discovery by teaching density ─────────────────────
let _topRegionsCache = null;

// Mapa canônico `parte:` → ids de pontos do BODY_DATA.
// DEVE permanecer em sincronia com PARTE_TO_POINTS em
// scripts/migration/build_guide_precise.py (mesma fonte usada para gerar os
// map_points). É a fonte de verdade para acender EXATAMENTE os pontos de uma
// região — não derivamos mais por heurística de interseção de map_points
// (que misturava regiões: cada condição lista a UNIÃO de todas as suas
// regiões focais, então "Região Inferior" herdava 'ombros'/'rins' da mesma
// condição e o clique caía no primeiro id, abrindo Ombros).
const PARTE_TO_POINTS = {
    'parte:cabeça':              ['vertice', 'frontal', 'sobrancelhas'],
    'parte:região_occipital':    ['occipital', 'occipital-detail'],
    'parte:bulbo_raquidiano':    ['bulbo', 'bulbo-detail'],
    'parte:pescoço':             ['laterais-pescoco', 'arredores-garganta', 'nuca'],
    'parte:parótida':            ['parotida'],
    'parte:amígdalas':           ['garganta'],
    'parte:olhos':               ['olhos'],
    'parte:ouvidos':             ['ouvidos'],
    'parte:nariz':               ['nariz'],
    'parte:boca':                ['boca'],
    'parte:língua':              ['boca'],
    'parte:dentes':              ['boca', 'maxilar'],
    'parte:garganta':            ['garganta', 'esofago'],
    'parte:ombros':              ['ombros'],
    'parte:glândulas_linfáticas':['linfaticas'],
    'parte:pulmões':             ['pulmoes'],
    'parte:coração':             ['coracao', 'cardiaca-posterior'],
    'parte:estômago':            ['estomago', 'estomago-detail'],
    'parte:fígado':              ['figado', 'figado-detail'],
    'parte:rins':                ['rins'],
    'parte:intestinos':          ['intestino'],
    'parte:região_inferior':     ['baixo-ventre', 'bexiga'],
    'parte:região_superior':     ['torax', 'regiao_omoplatas'],
    'parte:lombar':              ['sacro', 'coluna'],
    'parte:costas':              ['coluna', 'regiao_omoplatas'],
    'parte:sistema_circulatório':['coracao', 'pulmoes'],
    'parte:sistema_digestivo':   ['estomago', 'intestino', 'figado'],
    'parte:sistema_nervoso':     ['bulbo', 'vertice'],
    'parte:sistema_respiratório':['pulmoes', 'garganta'],
    'parte:órgãos_internos':     ['orgaos-internos'],
    'parte:mãos':                ['membros'],
    'parte:pernas':              ['membros'],
    'parte:pés':                 ['membros'],
};

// Pontos sem localização anatômica precisa na ilustração (o desenho é do
// tronco; mãos/pés não aparecem). Meishu-Sama agrupa mãos/pernas/pés como
// "membros e extremidades" → um único ponto genérico. NÃO acendemos esse
// ponto ao filtrar por região: piscar perto da perna ao clicar em "Mãos"
// passa impressão de erro. A região continua filtrando a lista normalmente.
const NON_LOCATABLE_POINTS = new Set(['membros']);

function computeTopRegions() {
    if (_topRegionsCache && _topRegionsCache.length > 0) return _topRegionsCache;
    if (!GUIA || !Object.keys(GUIA).length) return [];

    // Agrupar pelo `part` do ponto focal (cada focal_point carrega part+label).
    // Os ids vêm DIRETO do mapa canônico PARTE_TO_POINTS — nunca dos map_points
    // da condição, que são a união de todas as regiões dela.
    const byPart = {}; // part -> { label, conds:Set }

    Object.values(GUIA).forEach(c => {
        if (!c.focal_points) return;
        c.focal_points.forEach(fp => {
            if (!byPart[fp.part]) byPart[fp.part] = { label: fp.label, conds: new Set() };
            byPart[fp.part].conds.add(c.key);
        });
    });

    const result = Object.keys(byPart).map(part => {
        const ids = PARTE_TO_POINTS[part] || [];
        return {
            part,
            name: byPart[part].label,
            ids,
            // ids que realmente acendem no mapa (sem os pontos não localizáveis)
            visibleIds: ids.filter(id => !NON_LOCATABLE_POINTS.has(id)),
            count: byPart[part].conds.size
        };
    });

    // ids vazio = `part` ausente do mapa (ex.: parte nova no dado sem entrada
    // no JS). Omitimos em vez de acender pontos errados.
    _topRegionsCache = result.filter(r => r.count > 0 && r.ids.length > 0)
        .sort((a, b) => b.count - a.count);
    return _topRegionsCache;
}

function renderTopRegionsPanel() {
    const panel = document.getElementById('topRegionsPanel');
    if (!panel) return;

    const top = computeTopRegions();
    if (top.length === 0) {
        panel.innerHTML = '';
        panel.style.display = 'none';
        return;
    }

    const items = top.map(r => `
        <button
            type="button"
            onclick="selectRegionGuide('${escapeAttr(r.part)}')"
            onmouseenter="previewBodyPoints('${escapeAttr(r.visibleIds.join(','))}')"
            onmouseleave="clearBodyPointPreview()"
            class="group text-left px-4 py-3 rounded-lg bg-white dark:bg-[#111]
                   border border-gray-200 dark:border-gray-700
                   hover:border-purple-400 dark:hover:border-purple-500
                   hover:bg-purple-50 dark:hover:bg-purple-950/30
                   hover:shadow-sm
                   transition-all duration-150 relative">
            <div class="flex items-start justify-between gap-2">
                <span class="block text-sm font-semibold text-gray-800 dark:text-gray-100
                             group-hover:text-purple-800 dark:group-hover:text-purple-300
                             transition-colors leading-tight">${escHtml(r.name)}</span>
                <svg class="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-300 dark:text-gray-600
                            group-hover:text-purple-400 dark:group-hover:text-purple-500
                            transition-colors"
                     fill="none" stroke="currentColor" stroke-width="2.5"
                     viewBox="0 0 24 24" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                </svg>
            </div>
            <span class="block text-xs text-gray-400 dark:text-gray-500 mt-1
                         group-hover:text-purple-600/70 dark:group-hover:text-purple-400/70
                         transition-colors">
                ${r.count} purificaç${r.count === 1 ? 'ão' : 'ões'}
            </span>
        </button>
    `).join('');

    // Remove inline display style — visibilidade é controlada pelas classes
    // Tailwind do container (`hidden lg:block`) para esconder no mobile.
    panel.style.removeProperty('display');
    panel.innerHTML = `
        <div class="mt-6 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">

            <!-- Cabeçalho da seção -->
            <div class="flex items-center justify-between px-5 py-4
                        bg-gray-50 dark:bg-[#161616]
                        border-b border-gray-200 dark:border-gray-800">
                <div class="flex items-center gap-2.5">
                    <svg class="w-4 h-4 text-purple-500 dark:text-purple-400 flex-shrink-0"
                         fill="none" stroke="currentColor" stroke-width="2"
                         viewBox="0 0 24 24" aria-hidden="true">
                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                    </svg>
                    <div>
                        <h3 class="text-sm font-bold text-gray-800 dark:text-gray-100 leading-none mb-0.5">
                            Filtrar por Região do Corpo
                        </h3>
                        <p class="text-xs text-gray-400 dark:text-gray-500">
                            Toque em uma região para ver as purificações relacionadas
                        </p>
                    </div>
                </div>
            </div>

            <!-- Grid de regiões -->
            <div class="p-4 bg-white dark:bg-[#0d0d0d]">
                <div class="grid grid-cols-2 md:grid-cols-5 gap-2">
                    ${items}
                </div>
            </div>

        </div>`;
}

// ── Show / hide on tab switch ──────────────────────────────────────────────
function showConditionSelector() {
    loadGuia(); // pre-fetch
    loadSynonyms();
    const ctx = document.getElementById('contextPanel');
    if (ctx) ctx.classList.remove('hidden');
    renderTopRegionsPanel();
    // Auto-focus the search on desktop only — mobile would open the virtual keyboard.
    if (window.matchMedia && window.matchMedia('(min-width: 1024px)').matches) {
        setTimeout(() => {
            const inp = document.getElementById('guiaSidebarSearch');
            if (inp && document.activeElement !== inp) inp.focus({ preventScroll: true });
        }, 200);
    }
}
function hideConditionSelector() {
    const ctx = document.getElementById('contextPanel');
    if (ctx) ctx.classList.add('hidden');
}

// ── Mobile modal: also show conditions ────────────────────────────────────
// Patch openBodyFilterModal to populate with conditions after it's created
const _origOpenModal = window.openBodyFilterModal;
window.openBodyFilterModal = function() {
    if (typeof _origOpenModal === 'function') _origOpenModal();
    setTimeout(() => {
        const mlist = document.getElementById('filterModalList');
        if (mlist && guiaConditions.length) {
            mlist.innerHTML = `
                <div class="px-6 py-4 cursor-pointer text-xs font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:text-black" onclick="clearConditionGuide();closeBodyFilterModal()">— Todas as condições —</div>
                ${window.generateConditionOptions()}`;

            // Add search
            const header = document.querySelector('#filterModalCard .flex.justify-between');
            if (header && !document.getElementById('guiaModalSearch')) {
                const inp = document.createElement('input');
                inp.id = 'guiaModalSearch';
                inp.type = 'search';
                inp.placeholder = 'Buscar condição...';
                inp.oninput = () => filterGuiaSidebar(inp.value);
                inp.style.cssText = 'width:100%;padding:8px 12px;margin:8px 0 0;font-size:12px;' +
                    'border:1px solid #e5e7eb;border-radius:6px;outline:none;';
                header.insertAdjacentElement('afterend', inp);
            }
        }
    }, 50);
};

// ── Purificação Quick Search (top bar) ─────────────────────────────────────
// Entry point from any tab — types a purification name, autocompletes against
// the 88 canonical conditions (with synonym support), and on selection
// switches to the mapa tab and selects the condition.
window.onPurificacaoInput = function(value) {
    // Lazy-load data the first time the user interacts with the bar.
    if (!GUIA) loadGuia().then(() => onPurificacaoInput(value));
    if (!SYNONYMS_PT) loadSynonyms();

    const dropdown = document.getElementById('purificacaoSuggestions');
    const clearBtn = document.getElementById('purificacaoClear');
    if (!dropdown) return;

    const trimmed = (value || '').trim();
    if (clearBtn) clearBtn.classList.toggle('hidden', !trimmed);

    if (!trimmed) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        _setPurifBackdrop(false);
        return;
    }
    if (!guiaConditions.length) {
        // Data still loading; show a placeholder
        dropdown.innerHTML = `<div style="padding:10px 16px;font-size:11px;color:#aaa">Carregando guia…</div>`;
        dropdown.classList.remove('hidden');
        _setPurifBackdrop(true);
        return;
    }

    const q = normalize(trimmed);
    const synHit = resolveSynonym(q);
    const synCanonical = synHit ? normalize(synHit.canonical) : null;

    const matches = guiaConditions.filter(c => {
        const ln = normalize(c.label);
        return ln.includes(q) || (synCanonical && ln.includes(synCanonical));
    }).slice(0, 8);

    if (matches.length === 0) {
        // Fallback: oferece a busca completa do header com a query já preenchida.
        const safe = escHtml(trimmed);
        const safeAttr = escapeAttr(trimmed);
        dropdown.innerHTML = `
            <div class="px-4 py-4 text-center">
                <div class="text-[12px] text-gray-500 dark:text-gray-400 mb-3">
                    Nenhuma purificação para «${safe}»
                </div>
                <button type="button"
                    onclick="purificacaoFallbackSearch('${safeAttr}')"
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-md
                        text-[12px] font-bold uppercase tracking-[0.12em]
                        bg-black text-white dark:bg-white dark:text-black
                        hover:opacity-90 transition-opacity">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                    <span>Buscar "${safe}" em todos</span>
                </button>
                <div class="text-[10px] text-gray-400 mt-2 leading-snug">
                    Busca em todos os ensinamentos
                </div>
            </div>`;
        dropdown.classList.remove('hidden');
        _setPurifBackdrop(true);
        return;
    }

    const synBanner = synHit ? `
        <div class="px-4 py-2 border-b border-amber-200/40 dark:border-amber-700/40 text-[10.5px] leading-snug
            text-amber-800 dark:text-amber-300"
            style="background:rgba(184,134,11,.08)">
            Mostrando <b class="uppercase" style="letter-spacing:.04em">${escHtml(synHit.canonical)}</b>
            <span class="opacity-70">· você digitou "${escHtml(synHit.synonym)}"</span>
        </div>` : '';

    const rows = matches.map((c, i) => `
        <div data-key="${escapeAttr(c.key)}"
            class="purificacao-suggestion px-4 py-2.5 cursor-pointer text-[13px] flex items-center justify-between gap-3
                border-b border-gray-100 dark:border-gray-800 last:border-0
                text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] hover:text-black dark:hover:text-white
                ${i === 0 ? 'bg-gray-50 dark:bg-[#1a1a1a]' : ''}"
            onclick="selectPurificacao('${escapeAttr(c.key)}')">
            <span>${escHtml(c.label)}</span>
            <span class="text-[9.5px] font-bold uppercase whitespace-nowrap text-gray-400 dark:text-gray-500"
                style="letter-spacing:.06em">
                ${c.focal_points.length} pts
            </span>
        </div>
    `).join('');

    dropdown.innerHTML = synBanner + rows;
    dropdown.classList.remove('hidden');
    _setPurifBackdrop(true);
};

// Helper: mostra/esconde o backdrop dim atrás do dropdown da busca de purificação.
function _setPurifBackdrop(show) {
    const bd = document.getElementById('purificacaoBackdrop');
    if (!bd) return;
    bd.classList.toggle('hidden', !show);
}

window.onPurificacaoKeydown = function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        const first = document.querySelector('#purificacaoSuggestions [data-key]');
        if (first) selectPurificacao(first.getAttribute('data-key'));
    } else if (e.key === 'Escape') {
        closePurificacaoDropdown();
        e.target.blur();
    }
};

window.selectPurificacao = function(key) {
    if (!GUIA || !GUIA[key]) return;

    // Switch to mapa tab if we're not already there
    if (typeof STATE !== 'undefined' && STATE.activeTab !== 'mapa') {
        if (typeof setTab === 'function') setTab('mapa');
        if (typeof showConditionSelector === 'function') showConditionSelector();
    }

    // Select condition (sets focal points, citation, related teachings).
    // Wrap in setTimeout so the tab switch's DOM updates settle first.
    setTimeout(() => {
        if (typeof selectConditionGuide === 'function') selectConditionGuide(key);
    }, 60);

    closePurificacaoDropdown();
    clearPurificacaoSearch();
};

window.clearPurificacaoSearch = function() {
    const inp = document.getElementById('purificacaoInput');
    const clearBtn = document.getElementById('purificacaoClear');
    if (inp) inp.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    closePurificacaoDropdown();
};

window.closePurificacaoDropdown = function() {
    const dropdown = document.getElementById('purificacaoSuggestions');
    if (dropdown) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
    }
    _setPurifBackdrop(false);
};

// Fallback: usuário digitou na barra de purificação mas não achou nada.
// Limpa a barra, abre a busca completa do header e injeta a mesma query.
window.purificacaoFallbackSearch = function(query) {
    closePurificacaoDropdown();
    clearPurificacaoSearch();
    if (typeof openSearch !== 'function') return;
    openSearch();
    // Espera o modal montar e o input ganhar foco antes de injetar.
    setTimeout(() => {
        const input = document.getElementById('searchModalInput');
        if (!input) return;
        input.value = query;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
        // Posiciona caret no fim
        input.setSelectionRange(query.length, query.length);
    }, 100);
};

// Close dropdown when clicking outside the search bar
document.addEventListener('click', (e) => {
    const bar = document.getElementById('purificacaoSearchBar');
    if (bar && !bar.contains(e.target)) closePurificacaoDropdown();
});

// ── Helpers ────────────────────────────────────────────────────────────────
function normalize(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Valor para dentro de uma string JS com aspas simples que está num atributo
// on...="": escapa para o JS (\\ e ') e depois para o atributo HTML.
function escapeAttr(s) {
    return String(s || '')
        .replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' ')
        .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── Expose to global scope ─────────────────────────────────────────────────
window.showConditionSelector = showConditionSelector;
window.hideConditionSelector = hideConditionSelector;
window.loadGuia = loadGuia;

// ── Auto-init ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    if (typeof STATE !== 'undefined' && STATE.activeTab === 'mapa') {
        loadGuia();
        loadSynonyms();
    }
});
