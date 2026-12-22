
// --- LAYOUT HELPER FOR MAP MODE ---
function updateMapLayout(activeTab) {
    // Reverted: User wants specific sidebar scroll, handled in render logic.
}

// Citação no topo da aba: uma só, no mesmo formato em todas as seções
// (frase literal + título do ensinamento como link — js/citacoes.js).
// Antes era um bloco cinza grande com o texto fixo de `hero` dos dados.
function renderHero(heroText) {
    if (typeof listQuoteHtml !== 'function') return '';
    return listQuoteHtml(STATE.activeTab);
}

function renderSubAbaChips(subAbas, activeId) {
    // Em estudo_detalhado, os títulos de sub_aba são genéricos
    // ("Referência por Condição"); as categorias dentro têm nomes mais
    // descritivos ("Doenças Cerebrais e o Funcionamento Renal"). Trocamos
    // o conteúdo do dropdown para listar essas categorias.
    if (STATE.activeTab === 'estudo_detalhado' || STATE.activeTab === 'pratica') {
        return renderCategoriaChips(subAbas, STATE.activeCategoria);
    }

    const real = subAbas.filter(s => s.titulo);
    if (real.length === 0) return '';
    const activeLabel = activeId
        ? (real.find(s => s.id === activeId)?.titulo || 'Filtrar Tópicos')
        : 'Filtrar Tópicos';

    const opts = [
        `<button onclick="setSubAbaFilter(null)" class="sub-aba-opt${!activeId ? ' is-active' : ''}">Todos</button>`,
        ...real.map(s => `<button onclick="setSubAbaFilter(${jsArg(s.id)})" class="sub-aba-opt${s.id === activeId ? ' is-active' : ''}">${escHtmlText(s.titulo)}</button>`)
    ].join('');

    return `<div class="-mx-4 sm:-mx-8 md:-mx-12 mb-6 md:mb-8 mt-6 md:mt-4" style="border-bottom:1px solid var(--n-border)">
        <div class="px-4 sm:px-8 md:px-12 w-full py-3">
            <div style="position:relative;display:inline-block">
                <button onclick="toggleSubAbaDropdown(event)" class="sub-aba-trigger">
                    <span>${escHtmlText(activeLabel)}</span>
                    <svg class="sub-aba-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="sub-aba-dropdown hidden" id="subAbaDropdown">
                    ${opts}
                </div>
            </div>
        </div>
    </div>`;
}

function renderCategoriaChips(subAbas, activeCategoriaTitulo) {
    // Coleta todas as categorias (com titulo) de todas as sub_abas
    const categorias = [];
    subAbas.forEach(sa => {
        (sa.categorias || []).forEach(cat => {
            if (cat.titulo) categorias.push(cat.titulo);
        });
    });
    const unique = [...new Set(categorias)];
    if (unique.length === 0) return '';

    const activeLabel = activeCategoriaTitulo ? 'Mudar filtro' : 'Filtrar Tópicos';
    const opts = [
        `<button onclick="setCategoriaFilter(null)" class="sub-aba-opt${!activeCategoriaTitulo ? ' is-active' : ''}">Todos</button>`,
        ...unique.map(t => {
            return `<button onclick="setCategoriaFilter(${jsArg(t)})" class="sub-aba-opt${t === activeCategoriaTitulo ? ' is-active' : ''}">${escHtmlText(t)}</button>`;
        })
    ].join('');

    return `<div class="-mx-4 sm:-mx-8 md:-mx-12 mb-6 md:mb-8 mt-6 md:mt-4" style="border-bottom:1px solid var(--n-border)">
        <div class="px-4 sm:px-8 md:px-12 w-full py-3">
            <div style="position:relative;display:inline-block">
                <button onclick="toggleSubAbaDropdown(event)" class="sub-aba-trigger">
                    <span>${escHtmlText(activeLabel)}</span>
                    <svg class="sub-aba-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="sub-aba-dropdown hidden" id="subAbaDropdown">
                    ${opts}
                </div>
            </div>
        </div>
    </div>`;
}

function updateHeroAndChips() {
    const tabData = STATE.tabStructure?.[STATE.activeTab];
    if (!tabData) {
        const hc = document.getElementById('heroContainer');
        const sc = document.getElementById('subAbaChipsContainer');
        if (hc) hc.innerHTML = '';
        if (sc) sc.innerHTML = '';
        return;
    }
    const activeSubAbaData = STATE.activeSubAba
        ? tabData.sub_abas.find(s => s.id === STATE.activeSubAba)
        : null;
    const heroText = (activeSubAbaData?.hero) || tabData.hero || '';
    const hc = document.getElementById('heroContainer');
    if (hc) hc.innerHTML = renderHero(heroText);
    const sc = document.getElementById('subAbaChipsContainer');
    if (sc) sc.innerHTML = renderSubAbaChips(tabData.sub_abas, STATE.activeSubAba);
}

// Barra de abas em um nível só: cada seção é uma aba (antes eram 3 super-abas
// com 2 sub-escopos cada, em pílulas pequenas logo abaixo). O formato de grupo
// foi mantido porque o menu mobile e findTabGroup() dependem dele; grupo de
// uma seção só, com o mesmo nome, aparece uma única vez.
const TAB_GROUPS = [
    ['fundamentos', 'Fundamentos'],
    ['pratica', 'Prática'],
    ['por_regiao', 'Perguntas por Doença'],
    ['critica_farmacologica', 'Medicamentos'],
    ['estudo_detalhado', 'Pontos Focais'],
    ['estudo_aprofundado', 'Pontos Vitais na Prática'],
    ['mapa', 'Mapa Interativo'],
].map(([id, label]) => ({ id: id + '_group', label, cats: [{ id, label }] }));

function findTabGroup(tabId) {
    return TAB_GROUPS.find(g => g.cats.some(c => c.id === tabId));
}

function renderTabs() {
    const container = document.getElementById('tabsContainer');

    const catMap = CONFIG.modes[STATE.mode].cats;

    // Check if search is active (Global Search visual feedback)
    const searchQuery = document.getElementById('searchInput')?.value?.trim() || '';
    const hasActiveFilters = STATE.activeTags.length > 0 || STATE.activeCategories.length > 0 || STATE.activeSources.length > 0 || STATE.activeFocusPoints.length > 0;
    const isSearchActive = searchQuery.length > 0 || hasActiveFilters;

    // Desktop tabs — uma super-aba por grupo. Sub-escopos aparecem em pílulas
    // logo abaixo (renderTabScopeSwitcher).
    let html = '';
    if (STATE.data) {
        // Tela inicial (js/home.js): primeira aba. Enquanto está aberta,
        // nenhuma outra aba aparece como ativa.
        const homeActive = !!STATE.homeOpen && !isSearchActive;
        html = `<button onclick="openHome()" class="tab-btn ${homeActive
            ? 'border-cat-dark text-cat-dark'
            : 'border-transparent hover:text-black dark:hover:text-white text-gray-400'}">Início</button>`;
        html += TAB_GROUPS.map(group => {
            const groupCatIds = group.cats.map(c => c.id);
            const isActive = !isSearchActive && !STATE.homeOpen && groupCatIds.includes(STATE.activeTab);
            const target = groupCatIds.includes(STATE.activeTab) ? STATE.activeTab : groupCatIds[0];
            const color = catMap[target]?.color || 'gray-900';
            const activeClass = isActive
                ? `border-${color} text-${color}`
                : 'border-transparent hover:text-black dark:hover:text-white text-gray-400';
            return `<button onclick="setTab('${target}')" class="tab-btn ${activeClass}">${group.label}</button>`;
        }).join('');
    }

    // Adiciona aba Apostilas se houver itens (Modo Específico)
    const currentApostila = STATE.apostilas ? STATE.apostilas[STATE.mode] : null;
    if (currentApostila && currentApostila.items.length > 0) {
        const active = !isSearchActive && STATE.activeTab === 'apostila';
        const activeClass = active
            ? 'border-yellow-500 text-yellow-500' // Gold color for Apostila
            : 'border-transparent hover:text-black dark:hover:text-white text-gray-400';

        let label = currentApostila.title || 'Apostila';
        if (label.length > 15) label = label.substring(0, 12) + '...';
        label = escHtmlText(label);   // título digitado pelo usuário

        html += `<button onclick="setTab('apostila')" class="tab-btn ${activeClass} flex items-center gap-2 ml-auto">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            ${label}
            <span class="text-[0.65em] font-bold bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full ml-1 ${active ? 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/30' : ''}">${currentApostila.items.length}</span>
        </button>`;
    }

    container.innerHTML = html;

    // Mobile Tabs — único trigger que abre bottom sheet com toda a hierarquia.
    // Substitui o scroll lateral por um dropdown discoverable (Apple/Material 3).
    const mobileContainer = document.getElementById('mobileTabsContainer');

    if (mobileContainer) {
        let triggerLabel;
        if (STATE.activeTab === 'apostila') {
            const ap = STATE.apostilas ? STATE.apostilas[STATE.mode] : null;
            triggerLabel = (ap && ap.title) ? ap.title : 'Apostila';
        } else {
            const grp = findTabGroup(STATE.activeTab);
            const cat = grp?.cats.find(c => c.id === STATE.activeTab);
            const catLabel = cat?.label || '';
            const grpLabel = grp?.label || '';
            // Quando grupo e sub-escopo têm o mesmo nome (ex.: Mapa), mostra só uma vez.
            triggerLabel = (catLabel && grpLabel && catLabel !== grpLabel)
                ? `${grpLabel} / ${catLabel}`
                : (grpLabel || catLabel || 'Navegação');
        }
        if (STATE.homeOpen) triggerLabel = 'Início';

        const apCount = STATE.apostilas?.[STATE.mode]?.items?.length || 0;
        const apHidden = apCount === 0 ? 'hidden' : '';

        mobileContainer.innerHTML = `
            <button onclick="openMobileNavSheet()" class="mobile-nav-trigger" aria-label="Abrir menu de navegação" aria-haspopup="dialog">
                <span class="mobile-nav-trigger-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
                </span>
                <span class="mobile-nav-trigger-current">${escHtmlText(triggerLabel)}</span>
            </button>
            <button onclick="setTab('apostila')" id="apostilaMobileIndicator" class="apostila-mobile-indicator ${apHidden}" aria-label="Bandeja de impressão (${apCount} artigos)" title="Apostila">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                <span class="apostila-indicator-count">${apCount}</span>
            </button>
        `;

        renderMobileNavSheet();
    }
    updateMobileTabBar();

    // Populate Category Dropdown whenever tab changes
    if (typeof populateCategoryDropdown === 'function') {
        populateCategoryDropdown();
    }
    // Populate Source Dropdown
    if (typeof populateSourceDropdown === 'function') {
        populateSourceDropdown();
    }
    // Populate Subject Dropdown (New)
    if (typeof populateSubjectDropdown === 'function') {
        populateSubjectDropdown();
    }

    renderTabScopeSwitcher();

    updateUIForTab(STATE.activeTab);
    updateHeroAndChips();
}

// ─── Mobile Nav Bottom Sheet ─────────────────────────
// Renderiza o conteúdo hierárquico (super-aba > sub-escopo) dentro do sheet.
function renderMobileNavSheet() {
    const listEl = document.getElementById('mobileNavList');
    if (!listEl) return;

    const checkSvg = '<svg class="mobile-nav-item-check" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    const homeOn = !!STATE.homeOpen;
    let html = `<div class="mobile-nav-group-items is-standalone">
        <button onclick="closeMobileNavSheet(); openHome();" class="mobile-nav-item${homeOn ? ' is-active' : ''} is-standalone" role="menuitem" aria-current="${homeOn ? 'page' : 'false'}">
            <span class="mobile-nav-item-check-slot" aria-hidden="true">${homeOn ? checkSvg : ''}</span>
            <span class="mobile-nav-item-label">Início</span>
            ${homeOn ? '<span class="mobile-nav-item-current-dot" aria-label="Página atual"></span>' : ''}
        </button></div>`;
    TAB_GROUPS.forEach(group => {
        const groupActive = !homeOn && group.cats.some(c => c.id === STATE.activeTab);
        // Quando o grupo tem só um cat com o mesmo nome (ex.: Mapa/Mapa),
        // oculta o cabeçalho redundante e mostra só o item.
        const redundantHeader = group.cats.length === 1 && group.cats[0].label === group.label;
        if (!redundantHeader) {
            html += `<div class="mobile-nav-group-label${groupActive ? ' is-active-group' : ''}">${group.label}</div>`;
        }
        html += `<div class="mobile-nav-group-items${redundantHeader ? ' is-standalone' : ''}">`;
        group.cats.forEach(c => {
            const active = !homeOn && STATE.activeTab === c.id;
            html += `<button onclick="selectMobileNavItem('${c.id}')" class="mobile-nav-item${active ? ' is-active' : ''}${redundantHeader ? ' is-standalone' : ''}" role="menuitem" aria-current="${active ? 'page' : 'false'}">
                <span class="mobile-nav-item-check-slot" aria-hidden="true">${active ? checkSvg : ''}</span>
                <span class="mobile-nav-item-label">${c.label}</span>
                ${active ? '<span class="mobile-nav-item-current-dot" aria-label="Página atual"></span>' : ''}
            </button>`;
        });
        html += `</div>`;
    });

    const currentApostila = STATE.apostilas ? STATE.apostilas[STATE.mode] : null;
    if (currentApostila && currentApostila.items.length > 0) {
        const active = STATE.activeTab === 'apostila';
        const label = currentApostila.title || 'Apostila';
        html += `<div class="mobile-nav-group-label${active ? ' is-active-group' : ''}">Apostila</div>`;
        html += `<div class="mobile-nav-group-items">`;
        html += `<button onclick="selectMobileNavItem('apostila')" class="mobile-nav-item${active ? ' is-active' : ''}" role="menuitem" aria-current="${active ? 'page' : 'false'}">
            <span class="mobile-nav-item-check-slot" aria-hidden="true">${active ? checkSvg : ''}</span>
            <span class="mobile-nav-item-label">${escHtmlText(label)}<span class="mobile-nav-item-badge">${currentApostila.items.length}</span></span>
            ${active ? '<span class="mobile-nav-item-current-dot" aria-label="Página atual"></span>' : ''}
        </button>`;
        html += `</div>`;
    }

    // Instalar na tela inicial (lógica em js/main.js). No iPhone o toque só
    // mostra o caminho pelo menu do Safari: lá não há instalação por código.
    const installMode = typeof window.installMode === 'function' ? window.installMode() : '';
    if (installMode) {
        const shareSvg = '<svg class="mobile-nav-install-ico" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
        html += `<div class="mobile-nav-group-items is-standalone mobile-nav-install">
            <button onclick="installApp(this)" class="mobile-nav-item is-standalone" role="menuitem"${installMode === 'ios' ? ' aria-expanded="false" aria-controls="installHint"' : ''}>
                <span class="mobile-nav-item-label">Adicionar à tela inicial</span>
            </button>
            ${installMode === 'ios' ? `<p id="installHint" class="mobile-nav-install-hint" hidden>No Safari: ${shareSvg} Compartilhar, depois “Adicionar à Tela de Início”.</p>` : ''}
        </div>`;
    }

    listEl.innerHTML = html;
}

function openMobileNavSheet() {
    const sheet = document.getElementById('mobileNavSheet');
    if (!sheet) return;
    sheet.classList.remove('hidden');
    sheet.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => sheet.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', _mobileNavEscHandler);
}

function closeMobileNavSheet() {
    const sheet = document.getElementById('mobileNavSheet');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    setTimeout(() => { sheet.classList.add('hidden'); }, 280);
    document.body.style.overflow = '';
    document.removeEventListener('keydown', _mobileNavEscHandler);
}

function _mobileNavEscHandler(e) {
    if (e.key === 'Escape') closeMobileNavSheet();
}

// Barra fixa do celular (#mobileTabBar): marca onde a pessoa está.
function updateMobileTabBar() {
    const bar = document.getElementById('mobileTabBar');
    if (!bar) return;
    const current = STATE.homeOpen ? 'home' : (STATE.activeTab === 'mapa' ? 'mapa' : 'nav');
    bar.querySelectorAll('button[data-mtb]').forEach(b => {
        const on = b.dataset.mtb === current;
        b.classList.toggle('is-active', on);
        if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
}

function selectMobileNavItem(tabId) {
    closeMobileNavSheet();
    if (typeof setTab === 'function') setTab(tabId);
}

// Pílulas de sub-escopo (Fundamentos/Prática, Farmacologia/Orientações,
// Detalhado/Aprofundado), alinhadas horizontalmente sob a super-aba ativa
// no desktop e em uma linha simples no mobile.
function renderTabScopeSwitcher() {
    const desktopEl = document.getElementById('tabScopeSwitcher');
    const mobileEl = document.getElementById('tabScopeSwitcherMobile');
    const group = findTabGroup(STATE.activeTab);

    if (!group || group.cats.length <= 1) {
        if (desktopEl) { desktopEl.style.display = 'none'; desktopEl.innerHTML = ''; }
        if (mobileEl)  { mobileEl.style.display = 'none';  mobileEl.innerHTML = ''; }
        return;
    }

    const buttonHtml = group.cats.map((c, idx) => {
        const active = STATE.activeTab === c.id;
        const num = String(idx + 1).padStart(2, '0');
        return `<button type="button" onclick="setTab('${c.id}')" class="scope-tab${active ? ' is-active' : ''}">
            <span class="scope-tab-num">${num}</span>
            <span class="scope-tab-label">${c.label}</span>
        </button>`;
    }).join('');

    const isDesktop = window.innerWidth >= 768;

    if (desktopEl) {
        if (isDesktop) {
            desktopEl.style.display = 'block';
            // Inner é absolute para posicionarmos sob a super-aba ativa
            desktopEl.innerHTML = `<div class="absolute flex items-baseline gap-8" style="left:0;top:0.5rem">${buttonHtml}</div>`;
            requestAnimationFrame(() => positionDesktopScopeSwitcher(group));
        } else {
            desktopEl.style.display = 'none';
            desktopEl.innerHTML = '';
        }
    }

    // Mobile: sub-escopo agora vive dentro do bottom sheet (renderMobileNavSheet).
    // O elemento legado fica sempre oculto.
    if (mobileEl) {
        mobileEl.style.display = 'none';
        mobileEl.innerHTML = '';
    }
}

// Re-posiciona ao redimensionar a janela (desktop ↔ mobile + alinhamento)
let _resizeMapaTimer = null;
let _lastViewportWidth = window.innerWidth;
window.addEventListener('resize', () => {
    if (typeof renderTabScopeSwitcher === 'function') renderTabScopeSwitcher();
    // Mapa: pontos idle ficam escondidos no mobile; ao cruzar o breakpoint
    // 768px é preciso re-renderizar para mostrar/esconder corretamente.
    // Mas no mobile o scroll dispara resize (URL bar collapse) e o re-render
    // wiparia a citação ativa — então só re-renderiza quando a largura
    // realmente cruza o breakpoint horizontal.
    const newWidth = window.innerWidth;
    const crossedBreakpoint =
        (_lastViewportWidth < 768 && newWidth >= 768) ||
        (_lastViewportWidth >= 768 && newWidth < 768);
    _lastViewportWidth = newWidth;
    if (!crossedBreakpoint) return;
    if (typeof STATE !== 'undefined' && STATE.activeTab === 'mapa'
        && typeof renderBodyMapViews === 'function') {
        clearTimeout(_resizeMapaTimer);
        _resizeMapaTimer = setTimeout(renderBodyMapViews, 150);
    }
});

function positionDesktopScopeSwitcher(group) {
    const switcher = document.getElementById('tabScopeSwitcher');
    const inner = switcher?.firstElementChild;
    const tabsNav = document.getElementById('tabsContainer');
    if (!switcher || !inner || !tabsNav) return;
    // Encontra o <button> da super-aba ativa pelo label
    const activeBtn = Array.from(tabsNav.querySelectorAll('button'))
        .find(b => b.textContent.trim() === group.label);
    if (!activeBtn) return;
    const navBox = tabsNav.getBoundingClientRect();
    const btnBox = activeBtn.getBoundingClientRect();
    // Centraliza as pílulas sob o botão ativo
    const innerW = inner.offsetWidth;
    let left = (btnBox.left - navBox.left) + (btnBox.width - innerW) / 2;
    // Evita que vaze para fora do container
    const maxLeft = tabsNav.offsetWidth - innerW - 8;
    if (left < 8) left = 8;
    if (left > maxLeft) left = Math.max(8, maxLeft);
    inner.style.left = `${left}px`;
}

function renderBodyMapViews() {
    const map = document.getElementById('bodyMapContainer');
    if (!map) return;

    // Render Interactive Body Maps
    const views = [
        { id: 'front', img: 'assets/images/mapa_corporal_1.jpg', alt: 'Frente', points: BODY_DATA.points.front },
        { id: 'detail', img: 'assets/images/mapa_corporal_3.jpg', alt: 'Detalhes', points: BODY_DATA.points.detail },
        { id: 'back', img: 'assets/images/mapa_corporal_2.jpg', alt: 'Costas', points: BODY_DATA.points.back }
    ];

    let html = `
    <div class="flex flex-col-reverse min-[768px]:flex-col lg:flex-row gap-6 lg:gap-12 w-full max-w-full px-4 lg:px-8 mx-auto items-start">
        <!-- Sidebar (Desktop Only) — Guia de Atendimento -->
        <div class="hidden lg:block w-72 flex-shrink-0 bg-white dark:bg-[#111] border border-gray-100 dark:border-gray-800 sticky top-4 rounded-sm shadow-sm">
            <div class="p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#151515]">
                <p class="text-center text-xs font-bold uppercase tracking-[0.2em] text-gray-500 mb-2">Filtrar por Purificação</p>
                <input id="guiaSidebarSearch" type="search" placeholder="Buscar condição..."
                    autocomplete="off"
                    oninput="filterGuiaSidebar(this.value)"
                    class="w-full px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-[#1a1a1a] text-gray-700 dark:text-gray-300 outline-none focus:border-gray-400"
                    style="font-family:inherit">
            </div>
            <div id="bodyPointSidebarList" style="max-height:440px !important;overflow-y:auto !important;height:440px">
                <div class="px-5 py-3 cursor-pointer text-[10px] font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 transition-all text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] hover:text-black dark:hover:text-white"
                    onclick="clearConditionGuide()">
                    — Todas as condições —
                </div>
                ${typeof generateConditionOptions === 'function' ? generateConditionOptions() : ''}
            </div>
        </div>

            <div id="mobile-map-container" class="flex-grow grid grid-cols-1 min-[768px]:grid-cols-3 gap-6 w-full">
        ${views.map((view, i) => {
        const visibilityClass = i === 0 ? 'block' : 'hidden tablet-show'; // tablet-show will override hidden at 768px+
        return `
            <div id="view-${view.id}" class="${visibilityClass} relative group transition-all duration-300">
                <p class="text-center text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4 min-[768px]:hidden">${view.alt}</p>
                <div class="relative inline-block w-full">
                    <img src="${view.img}" alt="${view.alt}" class="w-full h-auto object-contain" id="${view.id}_img" />
                    <svg class="absolute inset-0 w-full h-full pointer-events-none" id="${view.id}_svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                        ${renderBodyPoints(view.points, view.id)}
                    </svg>
                </div>
            </div>`;
    }).join('')}
        </div>

        <!-- Unified Filter (Pill) - Visible on Mobile/Tablet (lg:hidden) -->
        <!-- Mobile: flex-col-reverse makes logic-last appear Visual-Top. -->
        <!-- Tablet: flex-col makes logic-first appear Visual-Top. We use order-first to make it logic-first. -->
        <div class="w-full lg:hidden flex justify-center px-4 relative z-[40] transition-all min-[768px]:order-first min-[768px]:mb-8 mb-4">
             <button onclick="openBodyFilterModal()"
                 class="group flex items-center gap-2 px-5 py-2.5 rounded-md transition-all"
                 style="background:var(--n-surface);border:1px solid var(--n-border);color:var(--n-text)">
                 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="opacity:0.7"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                 <span class="text-[11px] font-bold uppercase tracking-[0.2em]" style="color:var(--n-text)">Filtrar por Purificação</span>
             </button>
        </div>
    </div>

    <!-- Mobile Tabs (Below map for easy access) -->
    <div class="flex min-[768px]:hidden justify-center gap-3 mt-4 w-full">
            ${views.map((v, i) => `
                <button onclick="switchMobileView('${v.id}')"
                    id="tab-${v.id}"
                    class="px-4 py-2 text-[10px] font-bold uppercase tracking-widest border rounded-md transition-all ${i === 0 ? 'bg-black text-white border-black dark:bg-white dark:text-black' : 'bg-white dark:bg-black text-gray-400 border-gray-200 dark:border-gray-800'}">
                    ${v.alt}
                </button>
        `).join('')}
    </div>

    <!-- Indicador de scroll: seta pulsando "↓ N ensinamentos" abaixo do mapa
         (só aparece quando há filtro ativo e a lista está fora do viewport) -->
    <div id="mapResultsHint" class="hidden w-full flex justify-center mt-4 mb-2">
        <button onclick="scrollToMapResults()"
            class="map-results-hint flex items-center gap-2 px-4 py-2 transition-opacity"
            style="color: var(--n-accent, #B8860B)">
            <span class="text-[11px] font-bold uppercase tracking-[0.18em]" id="mapResultsHintLabel">
                ↓ ensinamentos
            </span>
        </button>
    </div>

    <!-- Banner inline "Regiões aproximadas" — aparece só ao selecionar condição pela sidebar -->
    <div id="conditionDisclaimerBanner" class="hidden w-full max-w-full px-4 lg:px-8 mx-auto mt-3 mb-2">
        <div style="background:rgba(184,134,11,0.08);border:1px solid rgba(184,134,11,0.3);border-radius:8px;padding:22px 26px 20px">
            <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(155,114,9,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:4px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                <div style="flex:1;min-width:0">
                    <p style="font:700 0.7rem/1 'Outfit',sans-serif;letter-spacing:0.18em;text-transform:uppercase;color:rgba(155,114,9,0.95);margin:0 0 14px">Regiões aproximadas</p>
                    <p style="font:italic 400 1.05rem/1.75 'Crimson Pro',serif;color:var(--n-text);opacity:0.92;margin:0 0 14px">"Ao fazer um autoexame de saúde, apalpe o corpo todo; como as toxinas se encontram onde há calor, se ao tocar estiver frio, está tudo bem. Contudo, se houver calor em algum lugar, ali reside o ponto vital. Além disso, ao pressionar, invariavelmente haverá dor."</p>
                    <p style="font:600 0.65rem/1.4 'Outfit',sans-serif;letter-spacing:0.16em;text-transform:uppercase;color:var(--n-muted);margin:0">Meishu-Sama — Locais com Febre e Dor são os Pontos Vitais</p>
                </div>
                <button onclick="document.getElementById('conditionDisclaimerBanner').classList.add('hidden')" style="background:none;border:none;color:var(--n-muted);cursor:pointer;font-size:22px;line-height:1;padding:4px 6px;flex-shrink:0;opacity:0.7" aria-label="Fechar">×</button>
            </div>
            <div style="display:flex;justify-content:flex-end;border-top:1px solid rgba(184,134,11,0.18);padding-top:14px">
                <button onclick="openRelatedItem('pontosfocaisvol02_02')"
                    style="background:none;border:none;color:rgba(155,114,9,0.95);font:700 0.7rem/1 'Outfit',sans-serif;letter-spacing:0.2em;text-transform:uppercase;cursor:pointer;padding:0">
                    Ler ensinamento →
                </button>
            </div>
        </div>
    </div>

    <!-- Context Panel: citation + top regions, below body maps -->
    <!-- Mobile (lg:hidden): topRegions oculto pois pontos focais já são clicáveis no mapa -->
    <div id="contextPanel" class="w-full max-w-full px-4 lg:px-8 mx-auto mt-6 mb-8">
        <div id="guideCitationPanel" style="display:none"></div>
        <div id="topRegionsPanel" class="hidden lg:block"></div>
    </div>
    `;


    map.innerHTML = html;

    // Re-populate top regions panel — its container is part of the body map
    // template that was just replaced, so the call from showConditionSelector
    // earlier in updateMapLayout was wiped out.
    if (typeof renderTopRegionsPanel === 'function') renderTopRegionsPanel();

    // Disclaimer wrapper was just rebuilt with class="hidden" (default state);
    // re-apply correct visibility if a selection is already active (e.g. user
    // switched tabs and came back).
    if (typeof updateMapDisclaimerVisibility === 'function') updateMapDisclaimerVisibility();
}

// Mobile View Switcher
function switchMobileView(viewId) {
    // 1. Hide all views
    ['front', 'back', 'detail'].forEach(id => {
        const el = document.getElementById(`view-${id}`);
        const btn = document.getElementById(`tab-${id}`);
        if (el) el.classList.add('hidden');
        if (btn) {
            btn.classList.remove('bg-black', 'text-white', 'border-black', 'dark:bg-white', 'dark:text-black');
            btn.classList.add('bg-white', 'dark:bg-black', 'text-gray-400', 'border-gray-200', 'dark:border-gray-800');
        }
    });

    // 2. Show target view
    const targetEl = document.getElementById(`view-${viewId}`);
    const targetBtn = document.getElementById(`tab-${viewId}`);

    if (targetEl) targetEl.classList.remove('hidden');
    if (targetBtn) {
        targetBtn.classList.remove('bg-white', 'dark:bg-black', 'text-gray-400', 'border-gray-200', 'dark:border-gray-800');
        targetBtn.classList.add('bg-black', 'text-white', 'border-black', 'dark:bg-white', 'dark:text-black');
    }
}


// --- TABLET FILTER MODAL ---
function openBodyFilterModal() {
    // 1. Check if modal already exists
    let modal = document.getElementById('bodyFilterModal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bodyFilterModal';
        modal.className = 'fixed inset-0 z-[9999] hidden';
        modal.innerHTML = `
        <div class="absolute inset-0 bg-white/60 backdrop-blur-sm transition-opacity opacity-0" id="filterModalBackdrop" onclick="closeBodyFilterModal()"></div>
            
        <!-- Modal Card(Centered) -->
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-white/95 dark:bg-[#111]/95 backdrop-blur-sm rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 flex flex-col max-h-[80vh] transition-all scale-95 opacity-0" id="filterModalCard">

            <!-- Header -->
            <div class="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-800">
                <h3 class="text-xs font-bold uppercase tracking-widest text-gray-500">Filtrar por Purificação</h3>
                <button onclick="closeBodyFilterModal()" class="text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>

            <!-- List -->
            <div class="overflow-y-auto flex-1 p-0" id="filterModalList">
                <!-- Dynamic Content -->
                <div class="px-6 py-4 cursor-pointer text-[10px] font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 last:border-0 transition-all text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#151515]"
                    onclick="selectCustomOption('', '-- Todos os pontos --', event)">
                    -- Todos os pontos --
                </div>
                ${typeof generateSidebarOptions === 'function' ? generateSidebarOptions() : ''}
            </div>
        </div>
    `;
        document.body.appendChild(modal);
    }

    // REFRESH CONTENT EVERY TIME (To update counts)
    const list = document.getElementById('filterModalList');
    if (list && typeof generateSidebarOptions === 'function') {
        list.innerHTML = `
            <div class="px-6 py-4 cursor-pointer text-[10px] font-bold uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 last:border-0 transition-all text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#151515]"
                onclick="selectCustomOption('', '-- Todos os pontos --', event)">
                -- Todos os pontos --
            </div>
            ${generateSidebarOptions()}
        `;
    }

    // 2. Open Modal Animation
    modal.classList.remove('hidden');

    // Prevent background scroll
    document.body.style.overflow = 'hidden';

    // Animation
    requestAnimationFrame(() => {
        const backdrop = document.getElementById('filterModalBackdrop');
        const card = document.getElementById('filterModalCard');
        if (backdrop) backdrop.classList.remove('opacity-0');
        if (card) {
            card.classList.remove('scale-95', 'opacity-0');
            card.classList.add('scale-100', 'opacity-100');
        }
    });
}

function closeBodyFilterModal() {
    const modal = document.getElementById('bodyFilterModal');
    if (!modal) return;

    const backdrop = document.getElementById('filterModalBackdrop');
    const card = document.getElementById('filterModalCard');

    // Close Animation
    if (backdrop) backdrop.classList.add('opacity-0');
    if (card) {
        card.classList.remove('scale-100', 'opacity-100');
        card.classList.add('scale-95', 'opacity-0');
    }

    // Restore Scroll
    document.body.style.overflow = '';

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 200);
}

// Custom Material Easing Scroll Function
function smoothScrollTo(targetPosition, duration) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    // Pre-start: Trick the animation into thinking it's already 20ms in
    // This ensures the first frame has non-zero movement (~2-3% progress)
    // solving the "first frame is static" issue.
    const PRE_START_MS = 20;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime - PRE_START_MS;
        const timeElapsed = currentTime - startTime;

        // EaseOutSine (iOS-style, gentlest deceleration)
        // sin(t * π / 2)
        const ease = (t) => {
            return Math.sin(t * Math.PI / 2);
        };

        // Ensure we don't overshoots
        const run = ease(Math.min(timeElapsed / duration, 1));

        window.scrollTo(0, startPosition + (distance * run));

        if (timeElapsed < duration) {
            requestAnimationFrame(animation);
        }
    }

    // Start immediately (Synchronous)
    animation(performance.now());
}

function updateUIForTab(tabId) {
    const alpha = document.getElementById('alphabetWrapper');
    const map = document.getElementById('bodyMapContainer');
    const list = document.getElementById('contentList');
    const empty = document.getElementById('emptyState');
    const searchInputs = document.querySelectorAll('.search-input');

    alpha.classList.add('hidden');
    map.classList.add('hidden');
    list.classList.remove('hidden'); // Ensure list is visible by default for standard tabs and Apostila
    if (empty) empty.classList.add('hidden'); // Default hide empty

    if (tabId === 'pontos_focais') {
        alpha.classList.remove('hidden');
        renderAlphabet();
    }

    const inputCountEl = document.getElementById('inputResultCount');

    // Reset visibility first
    if (inputCountEl) {
        inputCountEl.classList.remove('hidden');
        inputCountEl.style.display = ''; // Reset inline style
    }
    // Reset Mobile Count Visibility
    document.querySelectorAll('.search-count').forEach(el => {
        el.style.display = '';
    });

    if (tabId !== 'mapa') {
        if (typeof hideConditionSelector === 'function') hideConditionSelector();
    }

    if (tabId === 'mapa') {
        if (typeof showConditionSelector === 'function') showConditionSelector();
        searchInputs.forEach(input => input.classList.add('input-faded'));

        // Hide Search Wrappers to remove gap
        const mobileSearch = document.getElementById('mobileSearchWrapper');
        const desktopSearch = document.getElementById('desktopSearchWrapper');
        if (mobileSearch) mobileSearch.classList.add('hidden');
        if (desktopSearch) desktopSearch.classList.add('invisible'); // Use invisible for desktop to maintain header height if needed, or hidden? 
        // Actually, for desktop, the search is in the header grid. Hiding it might shift the title?
        // Let's check the HTML structure. #desktopSearchWrapper is col-span-7. 
        // If we hide it, the grid space remains but empty? Or content shifts?
        // User asked to "remove the gaps". On mobile it's a vertical stack block.
        // On desktop, it's a grid cell.
        // Let's try 'hidden' for mobile wrapper (vertical gap).
        // For desktop, maybe 'visibility: hidden' is safer to keep layout stable, or if user wants that gap gone too?
        // User specifically mentioned "search bar we hide on the 'Maps'" -> referring to previous behavior.
        // If I hide the mobile one, that definitely fixes the mobile/tablet vertical gap.
        if (desktopSearch) desktopSearch.classList.add('opacity-0', 'pointer-events-none'); // Keep layout, hide visual

        map.classList.remove('hidden');

        // Hide card counter specifically on mapa tab
        if (inputCountEl) {
            inputCountEl.classList.add('hidden');
            inputCountEl.style.display = 'none'; // Force hide override
        }
        // Hide Mobile Count specifically on mapa tab
        document.querySelectorAll('.search-count').forEach(el => {
            el.style.display = 'none';
        });

        // Intelligent Visibility: Only hide list if NO point is selected
        // We check both legacy STATE.bodyFilter and new STATE.selectedBodyPoint
        const hasSelection = STATE.bodyFilter || (STATE.selectedBodyPoint && STATE.selectedBodyPoint.length > 0);

        if (hasSelection) {
            list.classList.remove('hidden');
        } else {
            list.classList.add('hidden');
        }

        renderBodyMapViews(); // Ensure this helper exists or inline logic

        // Auto-scroll to filter button on mobile only (not tablets)
        if (window.innerWidth < 768) {
            setTimeout(() => {
                const filterBtn = document.querySelector('[onclick*="toggleMobileBodyFilter"]');
                if (filterBtn) {
                    const header = document.querySelector('header');
                    const headerHeight = header ? header.offsetHeight : 80;
                    const elementPosition = filterBtn.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 10;
                    smoothScrollTo(offsetPosition, 800);
                }
            }, 100); // Small delay for render
        }
    } else if (tabId === 'apostila') {
        searchInputs.forEach(input => input.classList.add('input-faded')); // Hide search for Apostila

        // Hide Tag Browser / Add All buttons in Apostila to avoid confusion
        const tagBrowser = document.getElementById('tagBrowserWrapper');
        if (tagBrowser) tagBrowser.style.display = 'none';

        // Remove Grid Layout for Apostila (It handles its own layout)
        list.className = ''; // Reset classes (removes grid/cols/gap)

        if (typeof renderApostilaView === 'function') {
            renderApostilaView();
        }
    } else {
        searchInputs.forEach(input => input.classList.remove('input-faded'));

        // Restore Search Wrappers
        const mobileSearch = document.getElementById('mobileSearchWrapper');
        const desktopSearch = document.getElementById('desktopSearchWrapper');
        // Note: mobileWrapper has 'md:hidden' by default in HTML. We just remove the explicit 'hidden' we added.
        if (mobileSearch) mobileSearch.classList.remove('hidden');
        if (desktopSearch) {
            desktopSearch.classList.remove('opacity-0', 'pointer-events-none', 'invisible');
        }

        // Reset body overflow when leaving mapa tab
        document.body.style.overflow = '';

        // Show Tag Browser for normal tabs
        const tagBrowser = document.getElementById('tagBrowserWrapper');
        if (tagBrowser) tagBrowser.style.display = 'block';

        // Restore Standard Grid Layout (Max 2 Columns for Nordic Layout)
        list.className = 'grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-x-20 md:gap-y-16 pt-12';

        // Standard list view is handled by applyFilters() which is called in setTab
    }
}

/* Observer removed as we are back to tab switching */
function updateTabStyle(activeId) {
    // Legacy function, can be removed or kept empty if other things call it
}

function renderActiveFilters() {
    const container = document.getElementById('activeFiltersWrapper');
    if (!container) return;

    // HIDE filters if in Apostila view (User request)
    if (STATE.activeTab === 'apostila') {
        container.innerHTML = '';
        container.classList.add('hidden');
        return;
    } else {
        container.classList.remove('hidden');
    }

    let items = [];

    // Categories
    if (STATE.activeCategories) {
        STATE.activeCategories.forEach(catId => {
            const label = CONFIG.modes[STATE.mode].cats[catId]?.label || catId;
            items.push({ text: label, onclick: `toggleFilter('category', ${jsArg(catId)})` });
        });
    }

    // Sources
    if (STATE.activeSources) {
        STATE.activeSources.forEach(src => {
            items.push({
                text: src,
                onclick: `toggleFilter('source', ${jsArg(src)})`
            });
        });
    }

    // Tags
    if (STATE.activeTags) {
        STATE.activeTags.forEach(tag => {
            items.push({ text: '#' + tag, onclick: `filterByTag(${jsArg(tag)})` });
        });
    }

    // Focus Points (New)
    if (STATE.activeFocusPoints) {
        STATE.activeFocusPoints.forEach(fp => {
            items.push({ text: 'Ponto: ' + fp, onclick: `filterByFocusPoint(${jsArg(fp)})` });
        });
    }

    // Subject (Assunto)
    if (STATE.activeSubject) {
        items.push({
            text: 'Assunto: ' + STATE.activeSubject,
            onclick: `setSubjectFilter(null)`
        });
    }

    // Body Filter
    if (STATE.bodyFilter) {
        // Find body point name if possible
        const point = BODY_DATA && BODY_DATA.points ?
            (BODY_DATA.points.front.find(p => p.id === STATE.bodyFilter) ||
                BODY_DATA.points.back.find(p => p.id === STATE.bodyFilter) ||
                BODY_DATA.points.detail.find(p => p.id === STATE.bodyFilter))
            : null;

        const label = point ? point.name : STATE.bodyFilter;
        items.push({ text: 'Região: ' + label, onclick: `toggleBodyPoint(${jsArg(STATE.bodyFilter)})` });
    }

    if (items.length === 0) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = 'flex';
    // Generate Chips HTML
    const chipsHtml = items.map(item => `
        <button onclick="${item.onclick}" class="group flex items-center gap-2 px-5 py-2 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 hover:border-red-400 hover:text-red-500 transition-colors shadow-sm active:scale-95">
            <span>${escHtmlText(item.text)}</span>
            <svg class="w-3 h-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
    `).join('');

    // Prepend Label
    container.innerHTML = `
        <span class="text-[10px] font-bold uppercase tracking-widest text-gray-300 self-center mr-2">Filtros:</span>
        ${chipsHtml}
    `;
}



function renderAlphabet() {
    const container = document.getElementById('alphabetContainer');
    const currentData = STATE.data[STATE.activeTab] || [];

    // For Perguntas e Orientações tab, show body parts instead of alphabet
    if (STATE.activeTab === 'qa') {
        // Extract all categories from current data
        const allCategories = new Set();
        currentData.forEach(item => {
            if (item.category_pt) {
                allCategories.add(item.category_pt);
            }
        });

        // Sort alphabetically
        const bodyParts = Array.from(allCategories).sort();

        // Clear container and add "All" button
        container.innerHTML = `<button onclick="filterByCategory('')" class="flex-none px-4 h-10 flex items-center justify-center text-xs font-bold border border-gray-200 dark:border-gray-800 rounded-full transition-all whitespace-nowrap ${STATE.activeCategory === '' ? 'btn-swiss-active' : 'bg-white dark:bg-black'}" id="btn-category-all">Todos</button>`;

        // Add body part buttons (cleaned without numbers)
        bodyParts.forEach(cat => {
            const cleanCat = typeof cleanTitle === 'function' ? cleanTitle(cat) : cat;
            const active = STATE.activeCategory === cat ? 'btn-swiss-active' : 'bg-white dark:bg-black hover:border-black dark:hover:border-white';
            const html = `<button onclick="filterByCategory(${jsArg(cat)})" class="flex-none px-4 h-10 flex items-center justify-center text-xs font-bold border border-gray-200 dark:border-gray-800 rounded-full transition-all whitespace-nowrap ${active}">${escHtmlText(cleanCat)}</button>`;
            container.insertAdjacentHTML('beforeend', html);
        });
    } else {
        // Standard alphabet for other tabs
        const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        const availableLetters = new Set(currentData.map(i => {
            const t = i.title_pt || i.title || '';
            if (!t) return '';

            // Normalize the ENTIRE string first to match filter logic
            // This handles cases like " A" (slug: a) or "(O) bs" (slug: o-bs)
            let clean;
            if (typeof toSlug === 'function') {
                clean = toSlug(t); // returns lowercase slug
            } else {
                clean = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, '');
            }

            if (!clean || clean.length === 0) return '';

            // Return first character as uppercase
            return clean.charAt(0).toUpperCase();
        }));

        // Clear container
        container.innerHTML = `<button onclick="filterByLetter('')" class="flex-none w-10 h-10 flex items-center justify-center text-xs font-bold border border-gray-200 dark:border-gray-800 rounded-full transition-all ${STATE.activeLetter === '' ? 'btn-swiss-active' : 'bg-white dark:bg-black'}" id="btn-letter-all">*</button>`;

        abc.forEach(l => {
            if (availableLetters.has(l)) {
                const active = STATE.activeLetter === l ? 'btn-swiss-active' : 'bg-white dark:bg-black hover:border-black dark:hover:border-white';
                const html = `<button onclick="filterByLetter(${jsArg(l)})" class="flex-none w-10 h-10 flex items-center justify-center text-xs font-bold border border-gray-200 dark:border-gray-800 rounded-full transition-all ${active}">${escHtmlText(l)}</button>`;
                container.insertAdjacentHTML('beforeend', html);
            }
        });
    }
}

function toggleSearch(type, forceState = null) {
    const wrapper = document.getElementById(`${type} SearchInputWrapper`);
    const btn = document.getElementById(`${type} SearchBtn`);
    const input = document.getElementById(`${type} SearchInput`);

    if (!wrapper) return;

    const isExpanded = wrapper.classList.contains('w-0');
    const shouldExpand = forceState !== null ? forceState : !isExpanded;

    if (shouldExpand) {
        wrapper.classList.remove('w-0');
        wrapper.classList.add('w-full');
        btn.classList.add('hidden');
        btn.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => input.focus(), 100);
    } else {
        wrapper.classList.remove('w-full');
        wrapper.classList.add('w-0');
        btn.classList.remove('opacity-0', 'pointer-events-none');
    }
}

function toggleSubAbaDropdown(e) {
    e.stopPropagation();
    const dd = document.getElementById('subAbaDropdown');
    if (!dd) return;
    const opening = dd.classList.contains('hidden');
    dd.classList.toggle('hidden');
    if (opening) {
        setTimeout(() => {
            document.addEventListener('click', function handler() {
                dd.classList.add('hidden');
                document.removeEventListener('click', handler);
            });
        }, 10);
    }
}
