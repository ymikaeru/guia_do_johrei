// ============================================================
// send-report-email — Supabase Edge Function
//
// Recebe webhook do Postgres quando há INSERT em
// translation_reports_guia e envia email para mioshie567@gmail.com
// via Resend.
//
// Configuração:
//   1. Deploy: copia este arquivo em Dashboard → Edge Functions
//   2. Secret: Dashboard → Edge Functions → Secrets → adicionar
//      RESEND_API_KEY = re_xxxxxxxxxxxxxxxxx
//   3. Webhook: Dashboard → Database → Webhooks → Create:
//        - Table: translation_reports_guia
//        - Events: INSERT
//        - Type: Supabase Edge Functions
//        - Function: send-report-email
//        - Method: POST
//
// Proteção contra uso por terceiros: a função NÃO confia no corpo do
// pedido. Do webhook ela aproveita só o id; o reporte é lido de novo
// na tabela (com a chave de serviço, que toda Edge Function já recebe)
// e só vira e-mail se existir e tiver sido criado há poucos minutos.
// Quem chamar a função direto, com conteúdo inventado, não consegue
// mandar nada: não há linha na tabela com aquele id.
//
// Opcional, trava a mais: criar o secret REPORT_WEBHOOK_SECRET e pôr o
// mesmo valor no header x-webhook-secret do webhook. Se o secret
// existir, pedidos sem o header certo recebem 401.
// ============================================================

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const WEBHOOK_SECRET = Deno.env.get("REPORT_WEBHOOK_SECRET");
// Fornecidas pelo Supabase a toda Edge Function.
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// O webhook dispara logo após o INSERT; reporte mais antigo que isto não é aviso novo.
const MAX_AGE_MS = 10 * 60 * 1000;

// Lê o reporte na tabela. Devolve null se não existir.
// deno-lint-ignore no-explicit-any
async function loadReport(id: string): Promise<any | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/translation_reports_guia?id=eq.${id}&select=*&limit=1`,
    { headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } },
  );
  if (!res.ok) throw new Error(`leitura do reporte falhou: ${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}
const TO_EMAIL = "mioshie567@gmail.com";

// Resend permite enviar a partir de "onboarding@resend.dev" sem
// verificar domínio — perfeito pra começar. Se quiser usar
// algo como "reportes@guiadojohrei.online", precisa verificar o
// domínio no Dashboard do Resend (instruções deles, ~10min).
const FROM_EMAIL = "Guia Johrei <onboarding@resend.dev>";

function fmtDateBR(iso: string | null): string {
  if (!iso) return "(data desconhecida)";
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function escapeHtml(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\n/g, "<br>");
}

// Só vira link o que for endereço web; "javascript:" e afins são descartados.
function safeUrl(u: unknown): string | null {
  try {
    const url = new URL(String(u || ""));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

// Comparação em tempo constante, para o segredo não vazar pelo tempo de resposta.
function sameSecret(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  if (ea.length !== eb.length) return false;
  let diff = 0;
  for (let i = 0; i < ea.length; i++) diff |= ea[i] ^ eb[i];
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Trava opcional: se o secret estiver configurado, exige o header do webhook.
  if (WEBHOOK_SECRET && !sameSecret(req.headers.get("x-webhook-secret") || "", WEBHOOK_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!RESEND_API_KEY || !SUPABASE_URL || !SERVICE_KEY) {
    return new Response("Function not configured", { status: 500 });
  }

  try {
    const payload = await req.json();
    // Database Webhook envia: { type, table, record, schema, old_record }
    if (payload?.type !== "INSERT" || payload?.table !== "translation_reports_guia") {
      return new Response("Ignored", { status: 400 });
    }
    const id = String(payload?.record?.id || "");
    if (!UUID_RE.test(id)) {
      return new Response("Ignored", { status: 400 });
    }

    // O conteúdo do e-mail vem da tabela, nunca do corpo do pedido.
    const r = await loadReport(id);
    if (!r) {
      return new Response("Not found", { status: 404 });
    }
    const age = Date.now() - new Date(r.created_at).getTime();
    // -60 s: folga para diferença de relógio entre o banco e a função.
    if (!(age >= -60_000 && age <= MAX_AGE_MS)) {
      return new Response("Ignored", { status: 409 });
    }
    const link = safeUrl(r.page_url);

    const title = r.article_title || r.article_id || "(sem título)";
    const subject = `[Guia Johrei] Reporte em "${title}"`;

    const textBody = [
      `📍 Ensinamento: ${title}`,
      `📂 Aba: ${r.tab || "(desconhecida)"}`,
      `🆔 ID: ${r.article_id || "(desconhecido)"}`,
      ``,
      `✂️ Trecho reportado:`,
      `"${r.selected_text || ""}"`,
      ``,
      `💬 Comentário do usuário:`,
      r.description ? `"${r.description}"` : "(sem comentário)",
      ``,
      `🔗 Abrir artigo:`,
      link || "(URL não capturada)",
      ``,
      `🕐 Recebido em: ${fmtDateBR(r.created_at)}`,
      ``,
      `—`,
      `Reporte ID: ${r.id || ""}`,
      `User Agent: ${(r.user_agent || "").slice(0, 200)}`,
    ].join("\n");

    const htmlBody = `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1a1a1a;line-height:1.6">
  <h2 style="margin:0 0 4px;font-size:18px;color:#000">📥 Novo reporte de tradução</h2>
  <p style="margin:0 0 20px;color:#888;font-size:13px">Recebido em ${escapeHtml(fmtDateBR(r.created_at))}</p>

  <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
    <tr><td style="padding:6px 0;color:#888;width:90px">Ensinamento</td><td style="padding:6px 0;font-weight:600">${escapeHtml(title)}</td></tr>
    <tr><td style="padding:6px 0;color:#888">Aba</td><td style="padding:6px 0">${escapeHtml(r.tab || "(desconhecida)")}</td></tr>
    <tr><td style="padding:6px 0;color:#888">ID</td><td style="padding:6px 0;font-family:monospace;font-size:12px">${escapeHtml(r.article_id || "")}</td></tr>
  </table>

  <div style="background:#fff8e6;border-left:3px solid #e6a23c;padding:14px 16px;border-radius:0 8px 8px 0;margin-bottom:20px">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#a87a1b;font-weight:700;margin-bottom:6px">Trecho reportado</div>
    <div style="font-style:italic;font-size:15px;line-height:1.55">"${escapeHtml(r.selected_text || "")}"</div>
  </div>

  ${r.description ? `
  <div style="background:#f5f5f5;padding:14px 16px;border-radius:8px;margin-bottom:20px">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#777;font-weight:700;margin-bottom:6px">Comentário do usuário</div>
    <div style="font-size:14px">"${escapeHtml(r.description)}"</div>
  </div>` : ""}

  ${link ? `
  <p style="margin:0 0 20px"><a href="${escapeHtml(link)}" style="display:inline-block;background:#1a1a1a;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:600">🔗 Abrir artigo</a></p>` : ""}

  <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
  <p style="color:#aaa;font-size:11px;margin:0;font-family:monospace">
    Reporte ID: ${escapeHtml(r.id || "")}<br>
    User Agent: ${escapeHtml((r.user_agent || "").slice(0, 200))}
  </p>
</div>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend error:", res.status, errText);
      return new Response("Email provider error", { status: 502 });
    }

    const result = await res.json();
    return new Response(JSON.stringify({ ok: true, resend_id: result.id }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Function error:", e);
    return new Response("Internal error", { status: 500 });
  }
});
