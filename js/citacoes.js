/* ============================================================
   js/citacoes.js — Citações de Meishu-Sama espalhadas pelo site
   (fim do artigo, meio das listas, abertura da home).

   Regra de conteúdo: cada frase é um trecho LITERAL do ensinamento
   indicado, da fala de Meishu-Sama (nunca da pergunta do fiel).
   A frase é conferida contra o texto do artigo antes de aparecer;
   se o texto mudar e ela deixar de existir, não é exibida.
   A escolha dá preferência a ensinamentos que a pessoa ainda não leu.
   ============================================================ */
(function () {
    'use strict';

    const QUOTES = [
        ['JK2_24', 'Alguns ministram de forma estilo metralhadora, achando que se fizerem no corpo todo acabarão acertando algum ponto vital, mas isso é inútil.'],
        ['pratica_005', 'Se colocar um pouco de força que seja, a saída da luz piora.'],
        ['pratica_005', 'Coisas que se curariam sem dificuldade não estão curando bem e isso é tudo porque entra força.'],
        ['pratica_006', 'Portanto, quanto mais o paciente estiver sofrendo ou quanto mais se quiser curar rápido, menos se deve fazer com "afinco".'],
        ['pratica_023', 'Por isso, às vezes a pessoa se esforça ao máximo tentando encontrar o ponto vital, mas não consegue.'],
        ['JK1_0', 'O ponto vital do estômago são os rins.'],
        ['JK1_7', 'Portanto, o ser humano deve criar uma mente capaz de descobrir o ponto vital.'],
        ['JK1_8', 'E, além disso, esse ponto vital está em um lugar inimaginável.'],
        ['JK2_0', 'Os pontos vitais do Johrei são apenas os lugares ruins.'],
        ['JK2_3', 'Estão ministrando em vários lugares, mas não estão compreendendo o ponto vital.'],
        ['JK2_4', 'Se retirar a força, a força espiritual sai continuamente.'],
        ['JK2_22', 'O aparecimento da febre se deve ao erro do ponto vital no Johrei; se errar o ponto, a febre aumentará ainda mais.'],
        ['JK2_27', 'Se ficarem ministrando fora do ponto vital, levará muito tempo.'],
        ['kata2_1', 'Portanto, os ombros são o ponto vital de todas as doenças.'],
        ['kata2_6', 'Claro que, para amolecer os ombros, quanto mais endurecidos estiverem, menos força se deve colocar.'],
        ['fundamentos_011', 'Por isso, para as pessoas que estão com problemas nas pernas, ao ministrar nos ombros, as pernas melhoram.'],
        ['fundamentos_011', 'Por isso, para fazer um exame de saúde, não há nada melhor do que observar os ombros.'],
        ['por_regiao_002', 'Por isso, ministrar Johrei nos ombros desperta mais o apetite do que ministrar Johrei no estômago.'],
        ['por_regiao_017', 'Como estão errando o ponto vital, está ocorrendo uma purificação generalizada.'],
        ['por_regiao_105', 'Será que não estão errando o ponto vital em algum lugar?'],
        ['por_regiao_186', 'O ponto vital dos olhos fica um pouco abaixo da região occipital, onde sempre há uma induração.'],
        ['por_regiao_239', 'Quanto mais retirar a força, mais forte se torna a força espiritual.']
    ];

    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const body = a => (a.conteudo || a.content_pt || a.content || '').replace(/　/g, ' ');
    const titleOf = a => {
        const t = (a.titulo || a.title_pt || a.title || '').trim();
        return typeof cleanTitle === 'function' ? cleanTitle(t) : t;
    };
    function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
    function dayOfYear() {
        const n = new Date();
        return Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 864e5);
    }

    // Escolhe uma citação conferida. `key` varia a escolha por contexto
    // (artigo aberto, aba); `exclude` são ids que não devem aparecer.
    function pick(key, exclude) {
        const skip = new Set(exclude || []);
        const read = STATE.readIds || new Set();
        const ok = QUOTES.map(([id, text]) => ({ id, text, item: STATE.globalData && STATE.globalData[id] }))
            .filter(q => q.item && !skip.has(q.id) && body(q.item).includes(q.text));
        if (!ok.length) return null;
        const unread = ok.filter(q => !read.has(q.id));
        const pool = unread.length ? unread : ok;
        return pool[(dayOfYear() + hash(key)) % pool.length];
    }

    function html(q, cls) {
        return '<a class="mq ' + cls + '" href="?id=' + encodeURIComponent(q.id) + '" onclick="event.preventDefault(); openQuoteSource(\'' + esc(q.id) + '\')">' +
            '<span class="mq-text">“' + esc(q.text) + '”</span>' +
            '<span class="mq-src">' + esc(titleOf(q.item)) + ' →</span></a>';
    }

    window.pickMeishuQuote = pick;

    window.openQuoteSource = function (id) {
        const item = STATE.globalData && STATE.globalData[id];
        if (!item || typeof openModal !== 'function') return;
        const i = (STATE.list || []).findIndex(x => x.id === id);
        const reader = document.getElementById('readModal');
        const readerOpen = !!reader && !reader.classList.contains('hidden');
        // Na lista, abre pela posição (mantém anterior/próximo da lista); no leitor, pelo artigo.
        if (i >= 0 && !readerOpen && !STATE.homeOpen) openModal(i);
        else openModal(-1, item);
    };

    // Fim do artigo: uma frase de outro ensinamento, de preferência ainda não lido.
    window.renderModalQuote = function (item) {
        const el = document.getElementById('modalQuote');
        if (!el) return;
        const q = item && pick(item.id, [item.id]);
        el.innerHTML = q ? html(q, 'mq-reader') : '';
        el.classList.toggle('hidden', !q);
    };

    // Meio da lista de uma aba.
    window.listQuoteHtml = function (tab) {
        const q = pick('lista:' + tab, []);
        return q ? html(q, 'mq-list') : '';
    };
})();
