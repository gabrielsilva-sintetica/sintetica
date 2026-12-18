# Formulários acessíveis, validação, upload e anti-spam (sem perder lead)

**Resumo em 3 linhas**
- Formulário bom = `label` real por campo, erro por campo ligado por `aria-describedby`, `aria-invalid`, foco no primeiro erro e região `aria-live`; validação no cliente é conforto, a do servidor é a que vale.
- Upload: validar extensão + MIME + tamanho + magic bytes no servidor, guardar fora de `public/`, entregar com URL assinada/autenticada e `Content-Disposition: attachment`.
- Nunca perder lead em silêncio: se o e-mail/SMTP/CRM falha, a API devolve erro (ou grava numa fila), jamais `success:true`. Anti-spam em camadas (honeypot, rate limit, captcha só se preciso) e consentimento LGPD explícito.

## Quando usar / quando NÃO usar
- Use este guia em qualquer formulário de captação (contato, briefing, orçamento). Upload só se o arquivo muda a proposta (briefing com anexo); senão peça link.
- NÃO use `noValidate` + validação só de "vazio" (erro do site estudado B, doc 09). NÃO use captcha de cara: aumenta fricção; comece com honeypot + rate limit + tempo mínimo.
- NÃO guarde upload em `public/` nem em disco de serverless (não persiste; doc 09).

## Como funciona (princípio)
1. HTML semântico faz 80%: `<label for>`, `type="email|tel"`, `autocomplete`, `required`, `inputmode`.
2. Camada JS: no submit, valida, marca `aria-invalid="true"`, escreve a mensagem num elemento referenciado por `aria-describedby`, move o foco ao primeiro inválido e anuncia um resumo em `role="alert"`/`aria-live`.
3. Servidor revalida tudo (o cliente pode ser burlado), limita taxa, sanitiza, persiste/entrega, e só então responde sucesso.
4. Entrega confiável: persistir primeiro (banco/fila/arquivo), notificar depois; falha de notificação gera retry e alerta, não resposta de sucesso falsa.

## Receita genérica
```html
<form id="lead" novalidate method="post" action="/api/lead" aria-describedby="form-status">
  <p id="form-status" role="status" aria-live="polite" class="sr-only"></p>
  <div class="field">
    <label for="email">E-mail <span aria-hidden="true">*</span></label>
    <input id="email" name="email" type="email" autocomplete="email" inputmode="email" required
           aria-describedby="email-hint email-err" aria-invalid="false">
    <small id="email-hint">Usaremos só para responder sua solicitação.</small>
    <small id="email-err" class="err" hidden></small>
  </div>
  <div class="field">
    <label for="phone">Telefone</label>
    <input id="phone" name="phone" type="tel" autocomplete="tel-national" inputmode="numeric" placeholder="(11) 91234-5678">
  </div>
  <!-- honeypot: escondido de humanos e de leitores de tela; bots preenchem -->
  <div style="position:absolute;left:-9999px" aria-hidden="true">
    <label>Site <input name="website" tabindex="-1" autocomplete="off"></label>
  </div>
  <input type="hidden" name="t" id="t">  <!-- timestamp de render: submit < 3 s = bot -->
  <label class="check"><input type="checkbox" name="consent" required aria-describedby="consent-err">
    Concordo com a <a href="/privacidade">Política de Privacidade</a> e com o contato sobre minha solicitação.</label>
  <small id="consent-err" class="err" hidden></small>
  <button type="submit">Enviar</button>
</form>
```
```js
const form = document.getElementById('lead'), status = document.getElementById('form-status');
document.getElementById('t').value = Date.now();
const rules = {
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Informe um e-mail válido.',
  consent: (v, el) => el.checked || 'É preciso concordar para enviar.',
};
function setErr(el, msg) {
  const out = document.getElementById(el.name + '-err'); if (!out) return;
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  out.textContent = msg || ''; out.hidden = !msg;
}
// máscara de telefone BR (formata, nunca bloqueia digitação; servidor normaliza dígitos)
form.phone.addEventListener('input', e => {
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  e.target.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
                 : d.length > 6  ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3') : d.replace(/(\d{0,2})/, '($1'));
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  let first = null;
  for (const [name, rule] of Object.entries(rules)) {
    const el = form.elements[name], r = rule(el.value, el);
    setErr(el, r === true ? '' : r); if (r !== true && !first) first = el;
  }
  if (first) { first.focus(); status.textContent = 'Corrija os campos destacados.'; return; }
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15000);   // timeout (site estudado B não tinha)
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), signal: ctrl.signal });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.status);
    status.textContent = 'Recebemos sua solicitação.'; form.reset();
  } catch (err) { status.textContent = 'Não foi possível enviar. Tente de novo ou chame no WhatsApp.'; }
  finally { clearTimeout(to); }
});
```
**Servidor (Next Route Handler; mesma lógica em Express/Astro endpoint)**
```ts
// app/api/lead/route.ts
export async function POST(req: Request) {
  const f = await req.formData();
  if (f.get('website')) return Response.json({ error: 'rejected' }, { status: 400 });   // honeypot: NÃO responda sucesso (ver nota abaixo)
  if (Date.now() - Number(f.get('t')) < 3000) return Response.json({ error: 'rapido' }, { status: 429 });
  // rate limit por IP (store: KV/Redis/Upstash). Em memória (Map) NÃO é compartilhado entre instâncias serverless: serve só em dev/instância única.
  // validar de novo: e-mail, tamanho de cada campo, consent === 'on'
  const lead = { email: String(f.get('email')).trim().slice(0, 200), at: new Date().toISOString() };
  await saveLead(lead);                          // 1) PERSISTE (DB/fila). Se falhar -> 500, nunca success
  try { await notify(lead); }                    // 2) e-mail/CRM; falha => marcar pendente + alertar
  catch (e) { await markPending(lead, e); }     // lead existe; reenvio automático
  return Response.json({ ok: true });
}
```
**Upload seguro (servidor)**
```ts
const ALLOWED = { pdf: [0x25,0x50,0x44,0x46], png: [0x89,0x50,0x4E,0x47], jpg: [0xFF,0xD8,0xFF] };   // magic bytes
const MAX = 10 * 1024 * 1024;
function sniff(buf: Uint8Array) { return Object.entries(ALLOWED).find(([, m]) => m.every((b, i) => buf[i] === b))?.[0]; }
// 1) checar file.size <= MAX ANTES de ler tudo (limite no proxy/body-parser também)
// 2) ext = sniff(primeiros bytes); rejeitar se não bater com a extensão declarada
// 3) nome novo = crypto.randomUUID() + ext (nunca usar o nome do cliente); salvar em bucket PRIVADO, fora de public/
// 4) entregar por rota autenticada ou URL assinada com expiração: Content-Disposition: attachment,
//    X-Content-Type-Options: nosniff, Cache-Control: private, no-store
// docx/doc/ppt: zip (50 4B 03 04) ou OLE (D0 CF 11 E0); considere antivírus (ClamAV/serviço) se aceitar Office.
```
Cliente: `<input type="file" accept=".pdf,.png,.jpg">` + checagem de tamanho antes do envio, barra de progresso com `XMLHttpRequest` ou `fetch` + stream; mensagem de erro por campo como os demais.

Corrigido em 2026-10-01: honeypot agora devolve 400 `rejected` em vez de `{ok:true}` (fingir sucesso mascara falhas e confunde quem teve autofill; o kit Next testa 400 `rejected`); rate limit em memória não é compartilhado entre instâncias serverless (testado: 6ª requisição em 10 min do mesmo IP = 429, mas só dentro de uma instância). Fonte: 04_recursos/starter_kit/nextjs/TESTADO.md.

## Parâmetros recomendados
- Timeout de envio 15-30 s; upload <= 10 MB por padrão (o site estudado B aceita 25 MB sem progresso, doc 09).
- Honeypot + tempo mínimo 3 s + rate limit (ex.: 5 envios/10 min por IP) antes de captcha; captcha invisível (Turnstile/hCaptcha/reCAPTCHA) só se o spam persistir [NÃO CONFIRMADO: nenhum dos docs mediu captcha].
- Alvo de toque >= 44 px (`min-height:2.75rem`, doc 07 §3.14); `font-size:16px` em inputs no mobile para evitar zoom do iOS sem travar zoom (doc 02 §5).
- Mensagens de erro em texto, perto do campo, com cor + ícone/texto (nunca só vermelho).
- Retenção: definir prazo para apagar anexos/leads (LGPD, minimização).

## Acessibilidade e reduced-motion
- `label` visível (placeholder não substitui), `aria-invalid`, `aria-describedby` (dica + erro), foco no primeiro erro, resumo em `role="alert"`/`aria-live="polite"`; não use só `title`.
- `autocomplete` correto ajuda quem tem limitações motoras (WCAG 1.3.5). Não bloqueie colar.
- Spinner/animações de envio: sem movimento essencial; respeitar reduced-motion (`animation:none`).
- Diálogo de lead (site estudado A usa Radix Dialog): foco preso, `Esc` fecha, foco devolvido ao gatilho.
- Captcha deve ter alternativa acessível; honeypot nunca focável (`tabindex=-1`, `aria-hidden`).

## Performance
- Formulário nativo = 0 KB JS; validação própria ~1-2 KB. Evite libs de formulário/validação (react-hook-form+zod somam dezenas de KB [NÃO CONFIRMADO: não medido aqui]) em landing.
- Carregue lógica do formulário só na rota (site estudado A: `lead-submit-flow-*` só em `/contact`, doc 06 §1).
- Captcha/third-party: carregar no foco do 1º campo ou no idle, não no load (doc 11 §3).
- Reservar altura de mensagens de erro/banner para não gerar CLS.

## Armadilhas
- Lista de erros do site estudado B (doc 09) para NÃO repetir: `noValidate` com validação só de vazio; sem `aria-invalid`/`aria-describedby`; extensão como única validação; `fetch` sem timeout/progresso; sem honeypot/captcha/consentimento LGPD; gravar em `public/uploads/briefings` (não funciona em serverless); **SMTP ausente => loga o briefing (PII) e responde `success:true` (lead perdido)**; sem rate limit; valida MIME mas não magic bytes; rota de download sem autenticação, `Content-Disposition: inline` e `Cache-Control: public, max-age=31536000, immutable` (arquivo confidencial acessível e cacheado 1 ano); links "Termos/Privacidade" apontando para `#inicio`.
- Logar PII em console de produção. Responder diferente para "e-mail existe/não existe" (enumeração).
- Honeypot com `display:none` simples: bots modernos ignoram; use posição fora da tela + nome plausível.
- Confiar em `accept=` ou `Content-Type` do cliente. Aceitar SVG de usuário (XSS).
- Validar só no cliente. Inserir input do usuário no HTML do e-mail sem escapar (o site estudado B tem `escapeHtml`, ponto forte, doc 09).
- Máscara que impede digitar/colar; `type="number"` para telefone.
- Cookie/analytics disparando "conversão" antes de o servidor confirmar (site estudado A confirma persistência antes de abrir o WhatsApp, doc 07 §3.4).

## Como validar/medir
- Teclado: Tab percorre na ordem; Enter envia; erro move o foco; leitor de tela (NVDA/VoiceOver) lê label+dica+erro.
- Axe/Lighthouse a11y para labels/contraste. Teste manual com zoom 200%.
- Simule falha: derrube o SMTP/CRM e confira que o lead foi persistido e há alerta; desligue a rede e confira a mensagem.
- Teste de upload: arquivo `.exe` renomeado para `.pdf` deve ser rejeitado; arquivo > limite; nome com `../`.
- `curl -I` na URL de download sem login deve dar 401/403; cabeçalhos `attachment` e `nosniff`.
- Envie 10 submits seguidos: o rate limit deve responder 429.

## Checklist
- [ ] Todo campo com `label` visível, `name`, `type`, `autocomplete`.
- [ ] Erro por campo com `aria-invalid` + `aria-describedby`; foco no 1º erro; resumo `aria-live`.
- [ ] Validação duplicada no servidor; tamanho máximo por campo.
- [ ] Honeypot + tempo mínimo + rate limit; captcha só se necessário.
- [ ] Checkbox de consentimento LGPD (não pré-marcado) com link real para a política, texto da finalidade e registro de data/versão.
- [ ] Persistir antes de notificar; falha de e-mail nunca vira sucesso; reenvio/alerta.
- [ ] Upload: tipo+tamanho+magic bytes, nome aleatório, armazenamento privado, download autenticado/assinado, `attachment`+`nosniff`.
- [ ] Timeout, estado de carregando, botão desabilitado durante envio, mensagem de erro útil com alternativa (WhatsApp/e-mail).
- [ ] Sem PII em logs; política de retenção definida.

## Estudos de caso
- **Sintetica `/seu-site-novo`** (doc 09): serve de lista de erros (acima). Pontos fortes: `escapeHtml` no e-mail e `path.basename` no download.
- **Web Star `/contact`** (doc 06 §5, doc 07 §3.4): único `<form>` real (nome, e-mail, telefone, empresa, select, textarea); chunk `lead-submit-flow` lazy só nessa rota; CTA do hero abre `Dialog` (nome >= 2 caracteres, telefone), chama a Edge Function `capture-lead`, **confirma persistência** e só então abre o WhatsApp (`noopener,noreferrer`). Inputs `font-size:16px` em <= 767px (doc 07 §2.4). Validação interna do chunk de contato não foi lida [NÃO CONFIRMADO]. Eventos de analytics filtram chaves PII (`name|email|phone|message|cpf|cnpj|token`, doc 07 §3.9).

## Fontes
Docs: 02 §5, 03 (Formulários), 06 §1/§5, 07 §2.4/§3.4/§3.9, 09 (Formulário, API, uploads, dívidas), 11 §3/§C.
Repos: nenhum clone específico de formulários; código de referência vem dos docs acima. `05_terceiros/webstar_raw/` não contém o chunk `Contact`/`lead-submit-flow` [NÃO CONFIRMADO o código].

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../design/conceitos/11-gestalt.md) — Design gráfico
- [Fluxo e tarefa](../design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../design/conceitos/28-formularios.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Melhoria progressiva (sem JS obrigatório)](../design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Microcopy de ação e rótulo](../design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Atrito: pedir pouco](../design/conceitos/59-atrito.md) — Conversão e posicionamento
<!-- indice:fim -->
