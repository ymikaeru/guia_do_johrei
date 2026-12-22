// --- FUNÇÕES DE UI (Animations Disabled) ---

// --- Search snippet + highlight helpers (accent-insensitive, HTML-safe) ---

function escHtmlSafe(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Escape para texto que vai DENTRO de um elemento (não em atributo): só os
// sinais que abrem marcação. Aspas ficam como estão.
function escHtmlText(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

// Valor de dado como argumento de função dentro de um atributo on...="":
// devolve a string JS já entre aspas e escapada para o atributo.
// Uso: onclick="abrir(${jsArg(item.id)})"  (sem aspas em volta)
function jsArg(value) {
    return escHtmlSafe(JSON.stringify(String(value ?? '')));
}

function tokenizeSearchQuery(query) {
    if (!query) return [];
    return query
        .split(/[\s&|]+/)
        .map(t => t.trim())
        .filter(t => t.length >= 2)
        .filter(t => !['AND', 'OR', 'NOT', 'E', 'OU', 'NAO', 'NÃO'].includes(t.toUpperCase()));
}

function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightSnippet(text, query) {
    if (!text) return '';
    const tokens = tokenizeSearchQuery(query);
    if (tokens.length === 0) return escHtmlSafe(text);

    const normText = removeAccents(text);
    const matches = [];
    for (const t of tokens) {
        const re = new RegExp(escapeRegex(removeAccents(t)), 'gi');
        let m;
        while ((m = re.exec(normText)) !== null) {
            if (m[0].length === 0) { re.lastIndex++; continue; }
            matches.push({ start: m.index, end: m.index + m[0].length });
        }
    }
    if (matches.length === 0) return escHtmlSafe(text);

    matches.sort((a, b) => a.start - b.start);
    const merged = [];
    for (const m of matches) {
        const last = merged[merged.length - 1];
        if (last && m.start <= last.end) {
            last.end = Math.max(last.end, m.end);
        } else {
            merged.push({ start: m.start, end: m.end });
        }
    }

    let out = '';
    let cursor = 0;
    for (const m of merged) {
        out += escHtmlSafe(text.substring(cursor, m.start));
        out += '<mark class="search-highlight">' + escHtmlSafe(text.substring(m.start, m.end)) + '</mark>';
        cursor = m.end;
    }
    out += escHtmlSafe(text.substring(cursor));
    return out;
}

// Build a contextual snippet (~windowSize chars) around the first match.
// Returns plain text (not escaped) — pass to highlightSnippet to render.
function stripMarkdownForSnippet(text) {
    return text
        .replace(/#{1,6}\s*/g, '')
        .replace(/\*\*([^*]*)\*\*/g, '$1')
        .replace(/\*([^*\n]+)\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^---+$/gm, '');
}

function buildSearchSnippet(content, query, windowSize = 160) {
    if (!content || !query) return '';
    const tokens = tokenizeSearchQuery(query).map(t => removeAccents(t));
    if (tokens.length === 0) return '';

    const plainContent = stripMarkdownForSnippet(content);
    const normContent = removeAccents(plainContent);
    let bestIdx = -1;
    let bestLen = 0;
    for (const t of tokens) {
        const idx = normContent.indexOf(t);
        if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
            bestIdx = idx;
            bestLen = t.length;
        }
    }
    if (bestIdx === -1) return '';

    const half = Math.floor(windowSize / 2);
    let start = Math.max(0, bestIdx - half);
    let end = Math.min(plainContent.length, bestIdx + bestLen + half);

    // Avoid chopping words at the edges (trim a partial word at start if close)
    if (start > 0) {
        const nextSpace = plainContent.substring(start, start + 25).search(/\s/);
        if (nextSpace > 0) start = start + nextSpace + 1;
    }
    if (end < plainContent.length) {
        const prevSpace = plainContent.substring(end - 25, end).search(/\s(?=\S*$)/);
        if (prevSpace > 0) end = end - 25 + prevSpace;
    }

    let snippet = plainContent.substring(start, end).replace(/\s+/g, ' ').trim();
    if (start > 0) snippet = '… ' + snippet;
    if (end < plainContent.length) snippet += ' …';
    return snippet;
}

// ── Estudo Aprofundado Q&A formatting ─────────────────────────────────────
// Splits article content into structured turns:
//   - header  : text before the first Q or A marker
//   - turns   : [{role:'pergunta'|'resposta'|'fala', text:'...'}]
//
// Recognises these marker patterns:
//   QUESTION : "Pergunta do Fiel/Ministrante", "Fala do fiel"
//   ANSWER   : "Resposta de Meishu-Sama", "Orientação de Meishu-Sama" (standard)
//              "Ensinamento de Meishu-Sama" as standalone line (orphan heuristic)
//              Inline suffix — e.g. «"quote text." Ensinamento de Meishu-Sama»
//
// Returns { isQA, header, question, answer, turns }
// For single-turn articles the legacy {question,answer} fields are also set.
function parseEstudoSections(content) {
    if (!content) return { isQA: false, header: '', question: '', answer: '', turns: [] };

    // ── Marker regexes ────────────────────────────────────────────────────
    // Q markers covering both plain-text and markdown-bold variants:
    //   plain   : "Pergunta do Fiel/Ministrante", "Fala do fiel"
    //   bold    : "**Pergunta**", "**(Pergunta)**", "**Interlocutor:**",
    //             "**Pergunta do Fiel:**", etc.
    //   continuation turns by the same interlocutor (very common in JK
    //   transcripts): "Relato/Comentário/Explicação/Afirmação do fiel",
    //   plus the "Pergunta da fiel" typo variant.
    const Q_MARKER = /(?:\*\*\s*\(?\s*(?:Pergunta(?:\s+do\s+(?:Fiel|Ministrante))?|Interlocutor|Fala\s+do\s+[Ff]iel)\s*:?\s*\)?\s*:?\s*\*\*|Pergunta\s+do\s+(?:Fiel|Ministrante)|Fala\s+do\s+[Ff]iel|(?:Relato|Coment[áa]rio|Explica[çc][aã]o|Afirma[çc][aã]o)\s+do\s+[Ff]iel|Pergunta\s+da\s+[Ff]iel)/i;

    // Standard A markers covering plain and markdown-bold variants:
    //   plain   : "Resposta de Meishu-Sama", "Orientação de Meishu-Sama",
    //             "Palavras de Meishu-Sama" (JK3/JK4 of 1948–49)
    //   bold    : "**Meishu-Sama:**", "**(Meishu-Sama)**",
    //             "**(Orientação de Meishu-sama)**", "**Resposta de Meishu-Sama:**"
    //   short   : "**(Orientação)**", "**(Resposta)**"  (no "de Meishu-Sama")
    //   colon inside the parenthesis also counts: "**(Meishu-sama:)**",
    //   "**(Pergunta do Fiel:)**" — otherwise "**(" and ":)**" leak into the text.
    // Plain variants reject the article-header pattern `: "TITLE"` (colon then
    // horizontal whitespace then opening quote) so headers like
    // `Orientação de Meishu-Sama: "Ponto vital..."` are not misread as markers.
    // Bare `Resposta de Meishu-Sama:` ending a line still matches (answer marker).
    const A_STANDARD = /(?:\*\*\s*\(?\s*(?:(?:Resposta|Orienta[çc][aã]o|Ensinamento|Palavras)\s+de\s+)?Meishu-[Ss]ama\s*:?\s*\)?\s*:?\s*\*\*|\*\*\s*\(\s*(?:Resposta|Orienta[çc][aã]o)\s*:?\s*\)\s*\*\*|(?:Resposta|Orienta[çc][aã]o|Palavras)\s+de\s+Meishu-Sama(?!:[ \t]+"))/i;

    // Orphan heuristic: a standalone "Ensinamento de Meishu-Sama" line
    // (not followed by colon + title, not part of the article header at pos 0)
    const A_ORPHAN_LINE = /^Ensinamento\s+de\s+Meishu-Sama\s*$/i;

    // Inline orphan: text ends with  ...» Ensinamento de Meishu-Sama
    // e.g. «"quote." Ensinamento de Meishu-Sama»
    const A_INLINE_SUFFIX = /\"\s+Ensinamento\s+de\s+Meishu-Sama\s*$/i;

    // ── Split content into logical blocks (paragraphs / lines) ───────────
    // We work line-by-line so markers can be detected as standalone lines.
    const lines = content.split('\n');

    // ── Identify marker positions ──────────────────────────────────────────
    // Each entry: { lineIdx, role: 'q'|'a', markerLen (chars to skip on same line) }
    const markers = [];

    // Check if any Q/A marker exists at all
    const hasQ = Q_MARKER.test(content);
    const hasAStd = A_STANDARD.test(content);

    // Detect orphan-style answers only when no standard answer marker is found
    let hasAOrphan = false;
    if (!hasAStd && hasQ) {
        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            // Skip the very first line (article header "Ensinamento de Meishu-Sama: ...")
            if (i === 0 && /Ensinamento\s+de\s+Meishu-Sama\s*:/i.test(trimmed)) continue;
            if (A_ORPHAN_LINE.test(trimmed) || A_INLINE_SUFFIX.test(trimmed)) {
                hasAOrphan = true;
                break;
            }
        }
    }

    if (!hasQ && !hasAStd && !hasAOrphan) {
        return { isQA: false, header: content, question: '', answer: '', turns: [] };
    }

    // ── Build char-offset marker list ──────────────────────────────────────
    // We rebuild char offsets from line positions
    let charOffset = 0;
    const lineOffsets = lines.map(l => {
        const off = charOffset;
        charOffset += l.length + 1; // +1 for '\n'
        return off;
    });

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        const off = lineOffsets[i];

        // Q marker
        const qm = line.match(Q_MARKER);
        if (qm) {
            markers.push({ pos: off + qm.index, role: 'q', skip: qm[0].length });
            continue;
        }

        // Standard A marker
        const am = line.match(A_STANDARD);
        if (am) {
            markers.push({ pos: off + am.index, role: 'a', skip: am[0].length });
            continue;
        }

        // Section heading (### lines) — treated as named separators so they
        // start their own turn instead of trailing inside the previous answer.
        if (trimmed.startsWith('#')) {
            markers.push({ pos: off, role: 'h', skip: 0 });
            continue;
        }

        // Orphan A markers
        if (!hasAStd && hasQ) {
            if (i > 0 && A_ORPHAN_LINE.test(trimmed)) {
                markers.push({ pos: off, role: 'a', skip: trimmed.length });
                continue;
            }
            if (A_INLINE_SUFFIX.test(trimmed)) {
                // The answer text is the whole line (minus the suffix)
                const suffixMatch = line.match(/(\"\s+Ensinamento\s+de\s+Meishu-Sama\s*)$/i);
                if (suffixMatch) {
                    // Insert answer marker AT the suffix position
                    const suffixPos = off + suffixMatch.index + 1; // after closing quote
                    markers.push({ pos: suffixPos, role: 'a', skip: suffixMatch[0].length - 1 });
                }
            }
        }
    }

    if (markers.length === 0) {
        return { isQA: false, header: content, question: '', answer: '', turns: [] };
    }

    markers.sort((a, b) => a.pos - b.pos);

    // ── Extract header (text before first marker) ──────────────────────────
    const firstMarkerPos = markers[0].pos;
    const header = content.slice(0, firstMarkerPos).trim();

    // ── Build turns ────────────────────────────────────────────────────────
    const turns = [];
    for (let i = 0; i < markers.length; i++) {
        const m = markers[i];
        const textStart = m.pos + m.skip;
        const textEnd = i + 1 < markers.length ? markers[i + 1].pos : content.length;
        const text = content.slice(textStart, textEnd).trim();
        if (text) {
            const roleMap = { q: 'pergunta', a: 'resposta', h: 'heading' };
            turns.push({ role: roleMap[m.role] || 'resposta', text });
        }
    }

    // ── Legacy single-turn shape ───────────────────────────────────────────
    const firstQ = turns.find(t => t.role === 'pergunta');
    const firstA = turns.find(t => t.role === 'resposta');
    const isQA = turns.some(t => t.role === 'pergunta' || t.role === 'resposta');

    return {
        isQA,
        header,
        question: firstQ ? firstQ.text : '',
        answer: firstA ? firstA.text : '',
        turns,
    };
}

// Wrapper: detects Q&A markers and renders all turns, otherwise delegates
// to formatBodyText. Supports multi-turn dialogues via sections.turns[].
function formatEstudoBody(text, searchQuery, focusPoints) {
    const sections = parseEstudoSections(text);
    if (!sections.isQA) {
        return formatBodyText(text, searchQuery, focusPoints);
    }

    const headerHtml = sections.header
        ? `<div class="estudo-header">${formatBodyText(sections.header, searchQuery, focusPoints)}</div>`
        : '';

    // Multi-turn: render each turn in sequence
    const turns = sections.turns || [];
    const turnsHtml = turns.map(turn => {
        if (turn.role === 'pergunta') {
            return `<div class="estudo-section estudo-pergunta"><span class="estudo-section-label">Pergunta do Fiel</span>${formatBodyText(turn.text, searchQuery, focusPoints)}</div>`;
        } else if (turn.role === 'heading') {
            return `<div class="estudo-secao-heading">${formatBodyText(turn.text, searchQuery, focusPoints)}</div>`;
        } else {
            return `<div class="estudo-section estudo-resposta"><span class="estudo-section-label">Meishu-Sama</span>${formatBodyText(turn.text, searchQuery, focusPoints)}</div>`;
        }
    }).join('');

    // Fallback for legacy/empty turns
    if (!turnsHtml) {
        const qHtml = sections.question ? `<div class="estudo-section estudo-pergunta"><span class="estudo-section-label">Pergunta do Fiel</span>${formatBodyText(sections.question, searchQuery, focusPoints)}</div>` : '';
        const aHtml = sections.answer   ? `<div class="estudo-section estudo-resposta"><span class="estudo-section-label">Meishu-Sama</span>${formatBodyText(sections.answer, searchQuery, focusPoints)}</div>` : '';
        return headerHtml + qHtml + aHtml;
    }

    return headerHtml + turnsHtml;
}

function formatBodyText(text, searchQuery, focusPoints) {
    if (!text) return '';
    // Escapes de markdown que vieram no texto ("1\." em títulos numerados,
    // "\[" e "\]"): mostra só o sinal, sem a barra invertida.
    text = text.replace(/\\([.\[\]])/g, '$1');
    // O texto vem do Storage remoto: neutraliza HTML antes de montar marcação.
    // Daqui em diante todo "<" do resultado é marcação nossa.
    text = escHtmlText(text);
    const lines = text.split('\n');
    // Ao destacar, pula as tags que já colocamos e as entidades do escape,
    // para nunca abrir um <mark> dentro de "<span class=...>" ou de "&amp;".
    const SKIP = '<[^>]*>|&(?:amp|lt|gt);';
    const markOutside = (str, pattern, wrap) =>
        str.replace(new RegExp(`(${SKIP})|${pattern}`, 'gi'),
            (m, skip, hit) => skip ? skip : wrap(hit));
    const highlight = (str) => {
        let result = str;

        // 1. Highlight Focus Points (Sober Style) - Run FIRST so Search can override
        if (focusPoints && focusPoints.length > 0) {
            // Remove accents for matching? Or strict? Usually body points are standard.
            // We use simple regex for points.
            const fpTerms = focusPoints
                .filter(fp => fp && fp.length > 0)
                .map(fp => escHtmlText(fp).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
                .join('|');

            if (fpTerms) {
                // Whole words for focus points to avoid matching parts of other words
                result = markOutside(result, `\\b(${fpTerms})\\b`,
                    hit => `<span class="focus-point-span">${hit}</span>`);
            }
        }

        if (!searchQuery) return result;

        let tokens;
        let useBoundaries = false;

        if (searchQuery.includes('|')) {
            tokens = searchQuery.split('|').filter(t => t.trim().length > 0);
            useBoundaries = true; // Keep explicit boundaries for pipe-separated keywords
        } else {
            // Default: Split by space
            tokens = searchQuery.split(/\s+/).filter(t => t.length > 0);
        }

        const terms = tokens
            .map(t => {
                const escaped = escHtmlText(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                // Refined Logic (User Feedback):
                // - Short words (< 3 chars) match strictly whole words (e.g. "o" won't match "cabelo")
                // - Longer words allow partial match (e.g. "toxina" matches "toxinas")
                if (!useBoundaries && t.length < 3) {
                    return `\\b${escaped}\\b`;
                }
                return escaped;
            })
            .join('|');

        if (!terms) return result;

        // Use word boundaries if requested OR if we built them manually above
        // Note: If useBoundaries is true (from |), we wrap everything in \b...\b later.
        // If false, we use the terms as is (which might contain \b for short words).
        const pattern = useBoundaries ? `\\b(${terms})\\b` : `(${terms})`;

        // We need to be careful NOT to match inside existing HTML tags (like <span class="...">)
        // Simple regex replace on HTML is tricky. 
        // Strategy: We want to match text, but ignore tag attributes. 
        // Since our structure is simple (just spans), maybe we assume search query doesn't match attributes?
        // E.g. "gray" search query.
        // Risk: <span class="bg-gray-100"> -> <span class="bg-<mark>gray</mark>-100"> -> BROKEN.

        // SAFE APPROACH: 
        // If we have focus highlight, we rely on the browser not to explode? 
        // OR we use a smarter replace needed?
        // Given complexity, let's keep it simple for now and assume search query is usually medical terms, not "class" or "gray".

        return markOutside(result, pattern,
            hit => `<mark class="search-highlight">${hit}</mark>`);
    };

    return lines.map(line => {
        const cleanLine = line.trim();
        if (!cleanLine) return '<br>';

        // Markdown Headers Support (User Request)
        // Convert ##, ###, #### to H3 (or similar)
        if (cleanLine.startsWith('#')) {
            const match = cleanLine.match(/^(#{1,6})\s*(.*)/);
            if (match) {
                // We use h3 for all for now to match visual consistency
                return `<h3>${highlight(match[2])}</h3>`;
            }
        }

        const qaMatch = cleanLine.match(/^(Pergunta|Resposta|P|R|P\.|R\.)(\s*[:\-\.]\s*)(.*)/i);

        if (qaMatch) {
            const label = qaMatch[1];
            const separator = qaMatch[2];
            const content = qaMatch[3];
            const isAnswer = /^(Resposta|R)/i.test(label);
            const indentClass = isAnswer ? 'pl-6 border-l-2 border-gray-100 dark:border-gray-800' : '';

            return `<p class="${indentClass}"><strong class="qa-label">${label}${separator}</strong>${highlight(content)}</p>`;
        }

        // Check for Uppercase Headers (legacy format)
        // Must ensure it actually has case (diff from lowercase) to avoid matching Japanese/Chinese/Numbers
        if (cleanLine.length < 80 && cleanLine === cleanLine.toUpperCase() && cleanLine !== cleanLine.toLowerCase() && !cleanLine.endsWith('.')) {
            return `<h3>${highlight(cleanLine)}</h3>`;
        }

        // Apply formatting (Highlight first, then Markdown to avoid highlighting HTML tags)
        let processed = highlight(cleanLine);

        // Markdown Bold: **text**
        processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Markdown Italic: *text* 
        processed = processed.replace(/\*([^\s*].*?)\*/g, '<em>$1</em>');

        return `<p>${processed}</p>`;
    }).join('');
}

function renderCategoriaHeader(titulo) {
    return `<div class="col-span-full categoria-header">
        <span class="categoria-header-bar" aria-hidden="true"></span>
        <span class="categoria-header-text">${escHtmlText(titulo)}</span>
    </div>`;
}

function buildCardHtml(item, i, activeTags, mode) {
    const catConfig = CONFIG.modes[mode].cats[item._cat];
    const currentApostila = STATE.apostilas ? STATE.apostilas[STATE.mode] : null;
    const isInApostila = currentApostila && currentApostila.items.includes(item.id);
    const catColorHex = { 'cat-blue': '#2C5F8D', 'cat-green': '#4A7C59', 'cat-purple': '#8B5A8E', 'cat-dark': '#1c1917' };
    const catColor = catColorHex[catConfig?.color] || 'var(--n-muted)';
    const allTags = [...(item.tags || []), ...(item.focusPoints || [])].slice(0, 6);
    const tagsHtml = allTags.length === 0 ? '' :
        `<div class="ci-tags">${allTags.map((t, idx) =>
            (idx > 0 ? '<span class="ci-dot" aria-hidden="true">·</span>' : '') +
            `<button onclick="filterByTag(${jsArg(t)}, event)" class="ci-tag${activeTags && activeTags.includes(t) ? ' is-active' : ''}">${escHtmlText(t)}</button>`
        ).join('')}</div>`;

    return `
    <article id="card-${i}" onclick="openModal(${i})" class="card-item cursor-pointer group${STATE.readIds && STATE.readIds.has(item.id) ? ' is-read' : ''}">
        <div class="ci-header">
            <span class="ci-cat" style="color:${catColor}">${escHtmlText(catConfig ? catConfig.label : item._cat)}</span>
            <div class="ci-actions">
                <button onclick="event.stopPropagation(); toggleApostilaItem(${jsArg(item.id)}, this)"
                    class="ci-save${isInApostila ? ' text-yellow-600' : ''}"
                    title="Adicionar à Apostila" aria-label="Adicionar à Apostila">
                    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                </button>
                ${STATE.readIds && STATE.readIds.has(item.id) ? '<span class="ci-read" title="Lido" aria-label="Lido">✓</span>' : ''}
                <span class="ci-arrow" aria-hidden="true">›</span>
            </div>
        </div>
        <h3 class="ci-title font-serif">${escHtmlText(typeof cleanTitle === 'function'
            ? cleanTitle(item.title_pt || item.titulo || item.title || '')
            : (item.title_pt || item.titulo || item.title || ''))}</h3>
        ${tagsHtml}
    </article>`;
}

function renderList(list, activeTags, mode, activeTab) {
    const el = document.getElementById('contentList');
    const emptyEl = document.getElementById('emptyState');
    const resultsBar = document.getElementById('resultsBar');
    const resultsCount = document.getElementById('resultsCount');
    if (!list || list.length === 0) {
        el.innerHTML = '';
        if (resultsBar) resultsBar.style.display = 'none';
        // Don't show empty state on map tab
        if (activeTab !== 'mapa') {
            emptyEl.classList.remove('hidden');
        } else {
            emptyEl.classList.add('hidden');
        }
        return;
    }
    emptyEl.classList.add('hidden');
    if (resultsBar && resultsCount) {
        const readCount = STATE.readIds ? list.filter(x => STATE.readIds.has(x.id)).length : 0;
        resultsCount.textContent = `${list.length} ensinamento${list.length !== 1 ? 's' : ''}` +
            (readCount ? ` · ${readCount} lido${readCount !== 1 ? 's' : ''}` : '');
        resultsBar.style.display = 'flex';
    }

    // Detect if we're showing cross-tab results
    const uniqueCategories = new Set(list.map(item => item._cat));

    // Show source label (ci-cat) in mapa or when results span multiple tabs
    if (activeTab === 'mapa' || uniqueCategories.size > 1) {
        el.classList.add('cross-tab-list');
    } else {
        el.classList.remove('cross-tab-list');
    }
    const isCrossTabSearch = uniqueCategories.size > 1;

    const tabData = STATE.tabStructure?.[activeTab];
    const showCategHeaders = !!tabData;
    let lastCategoria = '__NONE__';

    const hasSubAbas = tabData?.sub_abas?.some(s => s.titulo);
    let lastSubAba = '__NONE__';

    // Grupos = trechos seguidos com a mesma sub-aba + categoria.
    const groups = [];
    list.forEach((item, i) => {
        const key = (item._subAbaTitulo || '') + '\u0001' + (item._categoriaTitulo || '');
        const g = groups[groups.length - 1];
        if (g && g.key === key) g.items.push([item, i]);
        else groups.push({ key, sub: item._subAbaTitulo || '', cat: item._categoriaTitulo || '', items: [[item, i]] });
    });

    const rows = [];
    // Lista de aba com várias seções: vira um índice de seções que abrem ao toque,
    // em vez de uma rolagem única com centenas de títulos. Busca, filtro e listas
    // de uma seção só continuam como lista corrida.
    const collapsible = showCategHeaders && !isCrossTabSearch && activeTab !== 'mapa' && groups.length > 1 && list.length > 12;
    if (collapsible) {
        if (!STATE.openGroups) STATE.openGroups = new Set();
        const perSub = {};
        groups.forEach(g => { perSub[g.sub] = (perSub[g.sub] || 0) + 1; });
        const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        groups.forEach((g, gi) => {
            const alone = !g.cat || perSub[g.sub] === 1;   // sub-aba de uma seção só: ela mesma é o grupo
            if (hasSubAbas && !STATE.activeSubAba && g.sub && !alone && g.sub !== lastSubAba) {
                rows.push(`<div class="sub-aba-heading"><span>${escHtmlText(g.sub)}</span></div>`);
            }
            lastSubAba = g.sub;
            const name = alone ? (g.sub || g.cat) : g.cat;
            const gkey = activeTab + '\u0001' + g.key;
            const read = STATE.readIds ? g.items.filter(([it]) => STATE.readIds.has(it.id)).length : 0;
            rows.push(`<details class="list-group" data-gkey="${esc(gkey)}"${STATE.openGroups.has(gkey) ? ' open' : ''}
                ontoggle="onListGroupToggle(this)">
                <summary class="list-group-sum">
                    <span class="list-group-name">${escHtmlText(name)}</span>
                    <span class="list-group-count">${read ? read + ' / ' : ''}${g.items.length}</span>
                    <span class="list-group-chev" aria-hidden="true"><span class="lg-chev-arrow">›</span></span>
                </summary>
                <div class="list-group-body">${g.items.map(([it, i]) => buildCardHtml(it, i, activeTags, mode)).join('')}</div>
            </details>`);
        });
        el.classList.add('is-grouped');
        el.innerHTML = rows.join('');
        return;
    }
    el.classList.remove('is-grouped');
    list.forEach((item, i) => {
        // Sub-aba separator first (larger grouping) — must precede category headers
        if (hasSubAbas && !STATE.activeSubAba && item._subAbaTitulo && item._subAbaTitulo !== lastSubAba) {
            lastSubAba = item._subAbaTitulo;
            lastCategoria = '__NONE__'; // reset so categoria header re-renders inside new sub-aba
            rows.push(`<div class="sub-aba-heading"><span>${escHtmlText(item._subAbaTitulo)}</span></div>`);
        }
        if (showCategHeaders && item._categoriaTitulo && item._categoriaTitulo !== lastCategoria) {
            lastCategoria = item._categoriaTitulo;
            rows.push(renderCategoriaHeader(item._categoriaTitulo));
        }
        rows.push(buildCardHtml(item, i, activeTags, mode));
    });
    el.innerHTML = rows.join('');
}


// Seção da lista abriu/fechou. Guarda o estado e, no celular, mantém uma só
// seção aberta por vez e traz o nome dela para o topo da tela — assim fica
// claro onde se está e o que o toque fez.
let _listGroupBusy = false;
function onListGroupToggle(det) {
    if (!STATE.openGroups) STATE.openGroups = new Set();
    if (det.open) STATE.openGroups.add(det.dataset.gkey);
    else STATE.openGroups.delete(det.dataset.gkey);

    if (_listGroupBusy || !window.matchMedia('(max-width: 767px)').matches) return;
    const sum = det.querySelector('.list-group-sum');
    if (!sum) return;

    if (det.open) {
        _listGroupBusy = true;
        document.querySelectorAll('#contentList details.list-group[open]').forEach(d => {
            if (d !== det) { d.open = false; STATE.openGroups.delete(d.dataset.gkey); }
        });
        requestAnimationFrame(() => {
            _listGroupBusy = false;
            const y = det.getBoundingClientRect().top + window.scrollY - 110;
            window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        });
    } else if (det.getBoundingClientRect().top < 104) {
        // Fechou pelo cabeçalho preso no topo: volta a lista para a seção.
        const y = det.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: Math.max(0, y) });
    }
}
