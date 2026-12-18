# UX de área logada: hierarquia de ações, formulários inteligentes sem JS e celular × desktop

**Resumo em 3 linhas**
- Receita para botões que se explicam (um primário, ação específica, "Cancelar" como link, destrutivo à parte), filtros visíveis e removíveis, e páginas longas navegáveis no celular — tudo com HTML que funciona sem JavaScript.
- Formulário "inteligente" sem script = atributos certos: `type`, `inputmode`, `autocomplete` (só para o dado de quem digita), `spellcheck`, `autocapitalize`, `<select>` para lista fechada, `fieldset`/`legend` para grupos e etapas; o JS só acrescenta envio único e aviso de saída.
- Base: doc 18 (30 vídeos de UX, 2026-10-23), doc 17 (sites e repositórios de componentes), Web Interface Guidelines da Vercel (commit `434b7f9`) e a aplicação medida num produto real (identidade omitida, MANIFESTO §3).

## Quando usar / quando NÃO usar
- Use em back-office, portal de parceiro/cliente, painel administrativo: muitos formulários POST, listas com filtro, ações sensíveis, uso real no celular.
- Use também quando o app **precisa funcionar sem JS** (CSP rígida, dispositivos fracos, requisito de robustez): todas as regras daqui são HTML/CSS.
- NÃO aplique a regra de "um primário" a uma lista de cartões independentes que são produtos (vitrine de loja): lá cada cartão é a unidade de decisão.
- NÃO use `autocomplete` com token de pessoa (`name`, `email`, `tel`) em formulário onde alguém cadastra **outra** pessoa: o navegador sugere os dados de quem digita.

## Como funciona (princípio)
1. **Cor de destaque é escassa.** O primário marca a próxima ação esperada; tudo que se repete (por linha, por cartão) é secundário (doc 18, V05/V14; Refactoring UI).
2. **O rótulo diz o resultado** ("Registrar venda", "Enviar resposta"), não o mecanismo ("Enviar", "OK") (doc 18, V13).
3. **O caminho de saída é sempre visível**: "Cancelar" ao lado da ação, migalhas no topo, "Limpar filtros" quando há filtro.
4. **O teclado do celular é parte do formulário**: `inputmode`/`type` escolhem o teclado; `autocapitalize`/`spellcheck` evitam "correções" em código e e-mail.
5. **Sem JS primeiro, JS como camada**: o formulário envia e valida (no servidor) sem script; o script só impede o duplo envio e avisa antes de sair.

## Receita genérica

### Passo 1 — Hierarquia de ações
```tsx
// Rodapé de formulário: específico primeiro, "Cancelar" é link; no celular empilha em largura total.
const barraAcoes = "mt-4 flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch max-sm:[&>button]:w-full";
<div className={barraAcoes}>
  <button className={primario}>Registrar venda</button>
  <a className="inline-flex min-h-11 items-center underline" href="/vendas">Cancelar</a>
</div>

// Ação irreversível: bloco à parte, no fim da seção, com confirmação em duas etapas.
<div className="mt-4 grid gap-2 rounded-lg border border-dashed border-red-700/40 p-4">
  <h3>Bloquear acesso</h3>
  <p>Encerra as sessões e impede novos acessos até alguém desbloquear.</p>
  <ConfirmacaoEmDuasEtapas acao="Bloquear acesso" />
</div>
```
- Sem botão "Limpar" em formulário (apagar tudo sem querer custa mais que o atalho economiza).
- `disabled` só durante o envio ou com o motivo escrito ao lado, ligado por `aria-describedby` (doc 18, V11).
- Subnavegação dentro da página (`?secao=`) em chips com `aria-current="page"`; abas de página são outro componente.

### Passo 2 — Filtros que se veem e se desfazem
```tsx
// "Limpar filtros (N)": `href="?"` = mesma página sem query string. Zero JS.
function LimparFiltros({ q }: { q: Record<string, string | undefined> }) {
  const n = Object.entries(q).filter(([k, v]) => k !== "pagina" && v).length;
  return n ? <a href="?">Limpar filtros ({n})</a> : null;
}
```
- No celular, a barra de filtros vai numa **gaveta** `<details data-filtros>` com resumo "Filtros (N)", que o servidor
  renderiza com `open` quando há filtro aplicado; no desktop ela fica sempre aberta e sem o resumo (doc 17 §6 P2):
```css
/* FORA de @layer: o resumo usa utilitários (inline-flex), e a camada utilities venceria um display:none da base */
@media (min-width: 48rem) {
  @supports selector(::details-content) {
    details[data-filtros] > summary { display: none; }
    details[data-filtros]::details-content { content-visibility: visible; block-size: auto; }
  }
}
```
  Medido em 2026-10-23: Chrome e WebKit 26.5 iguais (campos visíveis e focáveis no desktop com o `<details>` fechado;
  escondidos a 375 px até tocar). Sem suporte a `::details-content`, o desktop mostra o resumo clicável (aceitável).
- Filtro, ordenação e página na URL (GET): compartilhável, o "voltar" funciona (doc 18, V22; guia 34).
- A contagem ("23 registros") fica junto da lista; "Filtrar" é secundário.

### Passo 3 — Formulário inteligente sem JS
| Campo | Atributos | Por quê |
|---|---|---|
| Telefone/WhatsApp | `type="tel"` (já dá o teclado), `autocomplete="tel"` se for de quem digita, `placeholder="(11) 91234-5678"` | teclado numérico com `+`; exemplo de formato com o rótulo sempre visível |
| E-mail | `type="email"`, `spellcheck={false}`, `autocapitalize="none"` | sem corretor, sem maiúscula inicial |
| Valor em R$ | `inputmode="decimal"`, prefixo "R$" visual (`aria-hidden`), unidade também no rótulo | teclado com vírgula; o leitor de tela ouve a unidade pelo rótulo |
| Percentual | `inputmode="decimal"`, sufixo "%" | idem |
| Código, chave, CNPJ | `spellcheck={false}`, `autocapitalize="characters"`; **sem** `inputmode="numeric"` no CNPJ | CNPJ alfanumérico no Brasil desde julho/2026 |
| Código 2FA | `inputmode="numeric"`, `autocomplete="one-time-code"` | o celular oferece o código recebido |
| UF, lista fechada | `<select>` nativo com as 27 unidades; valor antigo fora da lista continua como opção | sem erro de digitação; não apaga dado legado ao salvar |
| Nome, cidade | `autocapitalize="words"`; `autocomplete="name"`/`"address-level2"` se for de quem digita | inicial maiúscula no celular |
| Dado de terceiro | `<form autocomplete="off">` | o navegador não oferece o e-mail de quem está digitando |

- Centralize por **nome do campo**, mas só nomes sem ambiguidade (um `valor` pode ser e-mail numa tela e dinheiro noutra); a tela sempre pode sobrescrever.
- Obrigatórios: aviso "Campos com * são obrigatórios" no topo (o asterisco sozinho não se explica — WCAG 3.3.2).
- Formulário longo: etapas na `legend` ("2 de 5 · Seus dados"); repetições em `fieldset` ("Cota 2") para o leitor de tela não ouvir cinco rótulos iguais.
- Largura: formulário público longo pode ter duas colunas no desktop (`max-w-3xl` + grade `auto-fill,minmax(240px,1fr)`); no celular cai para uma.

### Passo 3b — Ordem do campo e opcional (atualizado em 2026-10-23, 2ª rodada)
- **Rótulo → dica → erro → controle**, em todas as larguras (GOV.UK, doc 20 §2.1): abaixo do campo, o teclado e o
  preenchimento automático do celular cobrem a mensagem. `aria-describedby` junta dica e erro.
- Obrigatório com `*` **e** opcional escrito "(opcional)" (Baymard: só 14% dos sites marcam os dois). O asterisco sozinho
  não explica o campo sem asterisco.
- Erro vindo do servidor (o caminho certo para app sem JS): título "Erro: …", resumo no topo em `role="alert"` com links
  `#id-do-campo`, valores repostos (nunca a senha). O GOV.UK usa `novalidate` porque as mensagens nativas são
  inconsistentes — vale quando o servidor já devolve erro por campo (doc 20 §6 R1).

### Passo 3c — Validação no navegador sem JS e movimento (atualizado em 2026-10-23, 3ª aplicação)
- **`:user-invalid`** (Baseline amplo desde 2026-05): borda e fundo de erro e um aviso estático só **depois** que a pessoa
  sai do campo ou tenta enviar; enquanto digita, nada de vermelho; some ao corrigir. O servidor continua validando.
```tsx
// no controle
className="aria-invalid:border-destructive user-invalid:border-destructive user-invalid:bg-erro-suave/40"
// no campo (o Field tem group/field): aviso revelado por CSS, acima do controle
<p className="hidden group-has-[:user-invalid]/field:flex text-sm text-erro">Confira este campo: está vazio ou fora do formato.</p>
```
- **Reduced motion: reduzir, não zerar** (Apple, Chrome — doc 21 §3.6): some o que desloca, gira, escala ou rola; ficam
  transições curtas de cor e opacidade, que explicam a mudança sem movimento.
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important;
    transition-property: color, background-color, border-color, outline-color, text-decoration-color, opacity !important;
    transition-duration: 120ms !important;
  }
}
```
- **`<details>` que desliza** só sem reduce e só onde o navegador anima até `auto` (`interpolate-size`, fora do Baseline:
  dentro de `@supports`); `overflow-clip-margin` para o contorno de foco dos itens não ser cortado.
- **Gaveta de filtros recolhida também com filtro aplicado** quando os chips (fora dela) já dizem o que está filtrado:
  a lista aparece na primeira tela (Baymard).

### Passo 4 — Página longa no celular
```tsx
<nav aria-label="Nesta página">
  <ul className="flex flex-wrap gap-2">
    <li><a className="chip" href="#dados">Dados</a></li>
    <li><a className="chip" href="#recebimento">Recebimento</a></li>
  </ul>
</nav>
<section id="dados">…</section>
```
```css
[id] { scroll-margin-top: 1rem; }                       /* o título não cola na borda ao pular */
h1, h2, h3 { text-wrap: balance; }                      /* sem palavra órfã */
a, button, summary, label, input, select, textarea {
  touch-action: manipulation;                            /* sem atraso de duplo toque */
  -webkit-tap-highlight-color: transparent;
}
```
- `<meta name="theme-color">` na cor do topo (no Next: `export const viewport = { themeColor: "#252422" }`).
- Alvo de toque ≥ 44 px no celular (36 px no desktop é aceitável com mouse).

### Passo 4b — Listas e processos (atualizado em 2026-10-23, 2ª rodada)
- **1ª coluna = cabeçalho da linha** (`<th scope="row">`): o leitor de tela anuncia cada célula com o nome da linha.
- **Celular por tarefa**: coluna de apoio marcada como secundária sai do cartão e vai para um `<details>` "Mais detalhes"
  na própria linha (no desktop nada muda). Só coluna de dado ou link — a célula é desenhada duas vezes.
- **Chips de filtro aplicado gerados dos próprios campos**: um componente que envolve o formulário de filtros pode ler
  os elementos `<Campo nome rotulo opcoes tipo>` dos `children` (Server Component: `Children.forEach` + `isValidElement`)
  e montar "Situação: Paga ×", cada chip um link com a URL atual menos aquele parâmetro. Fora da gaveta, para aparecer
  com ela fechada no celular. Nenhuma tela repete rótulos.
```tsx
const resto = new URLSearchParams(ativos.filter(([k]) => k !== campo.nome));
<a href={`?${resto}`}>{campo.rotulo}: {rotuloDaOpcao}<span aria-hidden="true"> ×</span><span className="sr-only"> (remover este filtro)</span></a>
```
- **Vazio por motivo** (Geist, doc 20 §1.7): primeiro uso diz por que está vazio e quando deixa de estar ("aparece quando
  uma venda sua é confirmada"); filtro sem resultado diz isso e oferece "Limpar filtros"; sem permissão diz com quem falar.
- **Processo com etapas = `<ol>` de etapas** (jornada): cada etapa com o valor de agora e link para a lista filtrada nela;
  a que pede ação de quem lê em destaque; setas só visuais (`aria-hidden` num elemento, não em `::after`, que entra no
  nome acessível). E **próximo passo** em frase humana ao lado do selo: o selo diz onde está; a frase diz o que falta.
- **Selo com cor + ícone + texto** (Carbon): ✓ sucesso, ! aviso, ✕ erro — distinguível em cinza.
- **Mudança visível é anunciada** (NN/g, doc 21 §5 N3): página "O que mudou" + faixa com **data para sumir** (sem JS,
  sem cookie de "fechar"); conferir no Git se alguma rota foi removida ou renomeada (`git log --diff-filter=DR`) antes de
  prometer que os favoritos valem — e, se mudou, `redirects`. Reorganizações grandes, em etapas.
- **Peças HTML declarativas** (Baseline medido em 2026-10-23, doc 20 §0.3): `<dialog>` amplo; `popover` e
  `<details name>` recentes; invoker commands (`commandfor`) recentes desde 2025-12 — só com caminho alternativo;
  `<select>` personalizável e anchor positioning **não** são Baseline.

### Passo 5 — A camada de JS (opcional)
```js
// Envio único: NÃO desabilite o botão no submit — o botão desabilitado sai do envio e o servidor perde name=value.
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (e.defaultPrevented || f.method !== "post" || f.target === "_blank") return;
  if (f.dataset.enviando) return e.preventDefault();
  f.dataset.enviando = "1";
  if (e.submitter?.children.length === 0) e.submitter.textContent = "Enviando…";
  setTimeout(() => delete f.dataset.enviando, 15000);    // download: a página não navega
});
addEventListener("pageshow", (e) => e.persisted && document.querySelectorAll("form[data-enviando]").forEach((f) => delete f.dataset.enviando));
// Aviso de saída só em formulário marcado e alterado:
document.addEventListener("input", (e) => e.target.form?.hasAttribute("data-avisar-saida") && (e.target.form.dataset.alterado = "1"));
addEventListener("beforeunload", (e) => document.querySelector("form[data-avisar-saida][data-alterado]:not([data-enviando])") && e.preventDefault());
```

## Parâmetros recomendados
- Um primário por bloco de decisão; no máximo 1–2 ações visíveis por linha de tabela (doc 18, V14).
- Alvo de toque 44 px (WCAG 2.5.8 pede 24 px; 44 px é a recomendação de plataforma).
- Rodapé de formulário empilhado abaixo de 640 px.
- Envio único: liberar depois de ~15 s ou no `pageshow` com `persisted`.

## Acessibilidade e reduced-motion
- Adorno de unidade ("R$") com `aria-hidden` e a unidade no rótulo.
- `translate="no"` em códigos (IND-5FFCFCAF) para o tradutor automático não estragar.
- Erro de campo ligado por `aria-describedby` + `aria-invalid`; resumo no topo com links `#campo` (doc 18, rec. 1).
- Links que abrem nova aba avisam: `<span class="sr-only"> (abre em nova aba)</span>`.
- Nada aqui anima; transições curtas seguem o guia 15 (reduced-motion global).

## Performance
- Tudo é atributo HTML/CSS: custo zero de bundle. O script do Passo 5 tem ~1 KB sem minificar.
- `<select>` nativo e checkbox nativo não carregam primitiva de JS.

## Armadilhas
- **Desabilitar o botão no `submit`** apaga o `name=value` dele do envio (ex.: `decisao=aprovar`) — use uma marca no formulário.
- **`autocomplete` de pessoa em cadastro de terceiro** sugere o nome/e-mail do operador.
- **`inputmode="numeric"` em CNPJ** trava o CNPJ alfanumérico; confira também se o back-end não remove letras (num produto real, uma função de limpeza removia as letras — registrado como risco).
- **Trocar texto livre por `<select>`** sem preservar o valor antigo apaga o dado ao salvar.
- **Dicas por nome de campo** com nome ambíguo (`valor`, `codigo`): só entre na tabela central o que é inequívoco.
- **`href="?"`** limpa toda a query string — inclusive parâmetros que não são filtro (aba, conta); ignore-os ou monte a URL.
- **Redesenho chegou no main enquanto a branch estava aberta** (produto real, 2026-10-23): sem commit na branch, `git stash -u`
  → `git merge --ff-only main` → `git stash pop`; nos conflitos de classe, ficar com o lado do redesenho e reaplicar só
  as classes novas da branch (ex.: `user-invalid:*`); revisar também o que mesclou sozinho (a faixa nova precisou da
  linguagem nova; um campo com prefixo ficou com superfície antiga). **Rodar o axe na vitrine de novo**: o fundo novo da
  tela derrubou o laranja de 3,10:1 para 2,77:1 numa demonstração — regressão herdada que só o axe pegou.
- **Medir cor depois da transição**: com `transition-colors`, a borda logo depois do `Tab` ainda está no meio do caminho;
  espere a duração (ou compare com a cor de `text-destructive` calculada) antes de concluir.
- **Outra sessão com servidor na mesma porta**: o `reuseExistingServer` do Playwright usa o servidor que já estiver lá
  (de outro checkout, com outro banco) — 5 de 6 testes falharam no login. Com sessões em paralelo, porta própria por frente.
- **Aviso de saída segura o reload no teste**: com `beforeunload` ativo num formulário alterado, `page.reload()` espera
  para sempre — abra página nova (ou aceite o diálogo) depois de digitar.
- **`cn()`/tailwind-merge resolve conflito pela ordem**: `cn(cond && "max-md:hidden", "max-md:grid …")` deixa a coluna
  visível — a última classe de display da mesma variante vence. Classe condicional que precisa ganhar vai por último.
- **Regra na camada `base` não vence utilitário**: com cascade layers do Tailwind 4, `display:none` em `@layer base`
  perde para `.inline-flex` em `utilities` — a regra que precisa ganhar de uma classe vai sem camada (ou vira variante).
- **`getBoundingClientRect` não diz se está visível**: conteúdo escondido por `content-visibility: hidden` (como o de um
  `<details>` fechado) ainda mede altura quando consultado; para "está visível?", use `el.checkVisibility()`.
- **CLI do shadcn numa worktree**: o dry-run do 4.22.1 apontou para fora do repositório; leia os caminhos ou use `shadcn view <item>` (guia 34).

## Como validar/medir
- Grep de auditoria: telas com mais de um primário, botões "Salvar/Enviar" sozinhos, `disabled` sem `aria-describedby`, campos sem `inputmode`/`autocomplete`, barras de filtro sem "Limpar".
- Playwright a 375 px: sem rolagem horizontal, rodapé empilhado, chips com alvo ≥ 44 px.
- axe WCAG 2.2 A/AA nas telas tocadas (desktop e 375 px).
- Teste sem JS (`javaScriptEnabled: false`): formulário envia, link "Limpar filtros" funciona.
- Teste com pessoas (5 por perfil) para o que o código não mede: erro acima ou abaixo do campo no celular (doc 18, rec. 9).

## Checklist
- [ ] Um primário por tela/bloco; repetidos em secundário; destrutivo em zona de perigo com confirmação.
- [ ] Rótulos verbo + resultado; "Cancelar" em criar/editar; nenhum "Limpar" de formulário.
- [ ] `disabled` só com motivo escrito.
- [ ] Filtro na URL, "Limpar filtros (N)", contagem junto da lista.
- [ ] `type`/`inputmode`/`autocomplete`/`spellcheck`/`autocapitalize` por campo; dado de terceiro com `autocomplete="off"`.
- [ ] Lista fechada em `<select>` preservando valor antigo; obrigatórios explicados; etapas e grupos em `fieldset`.
- [ ] Página longa com "Nesta página"; `scroll-margin-top`; `theme-color`; alvo 44 px.
- [ ] JS só para envio único e aviso de saída.

## Estudos de caso
- **Produto real — 1ª aplicação (monorepo Next 16 + React 19 + Tailwind 4; só leitura, 2026-10-23)**: auditoria por script em 82 telas [MEDIDO] (10 telas com mais de um primário, 0 telas de criar/editar com "Cancelar", 230 campos sem dica de teclado, UF em texto livre, cadastro público com ~20 campos em 448 px). Aplicado: dicas centralizadas no componente de campo (230 campos de uma vez), "Limpar filtros" em 13 telas, 15 rótulos reescritos, "Cancelar" em 6 telas, bloqueio de usuário em zona de perigo, "Nesta página" em 2 páginas longas, envio único e aviso de saída. Também: gaveta de filtros no celular em 13 telas e checagem de `style=` no e2e (doc 17). Resultado [MEDIDO]: e2e 6/6, axe WCAG 2.2 A/AA com 0 violações em 44 telas × 2 tamanhos, WebKit 26.5 igual ao Chrome. Backlog com motivo: erro por campo do servidor, CNPJ alfanumérico na API, rastreador de status.
- **Produto real — 2ª rodada (2026-10-23)**: auditoria de tabelas [MEDIDO] (28 com 7–11 colunas, 4 células
  com 3–4 ações, todas formulários em linha). Aplicado: colunas secundárias em 6 tabelas, chips de filtro em 13 telas
  sem editá-las, vazio por motivo, jornada de status com próximo passo, erro entre dica e campo, "(opcional)", `th
  scope="row"`, selo com ícone. Ficou no backlog com desenho: erro por campo do servidor via Server Action (precisa da
  API e de prova sem JS), contrato de URL único, rastreador por indicação (precisa das datas na API).

## Fontes
- Doc 18 (`18_videos_ux_estudados.md`): 30 vídeos de UX (NN/g, Smashing/Vitaly Friedman, Chrome Developers, Kevin Powell e outros), fichas e §4 com recomendações; acessado em 2026-10-23.
- Doc 17 (`17_sites_e_repos_similares_estudados.md`): sites e repositórios de componentes semelhantes a shadcn/React Bits/GetLayers; acessado em 2026-10-23.
- Web Interface Guidelines — `vercel-labs/web-interface-guidelines`, `command.md`, commit `434b7f91364665f2f733b310ec54809bf8f37937` (2026-10-05), MIT; lido em 2026-10-23.
- WHATWG HTML — atributos `autocomplete` (tokens), `inputmode`, `enterkeyhint`; WCAG 2.2 (3.3.2 Rótulos ou instruções, 2.5.8 Tamanho do alvo).
- Receita Federal — CNPJ alfanumérico a partir de julho/2026 [LIDO em notícias oficiais anteriores; NÃO CONFIRMADO nesta sessão a norma exata].

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Espaço negativo e figura/fundo](../design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../design/conceitos/11-gestalt.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Densidade de informação](../design/conceitos/21-densidade.md) — Layout e composição de página
- [Dados densos: tabelas, gráficos e painéis](../design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Carga cognitiva e decisão](../design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Arquitetura de informação e navegação](../design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Fluxo e tarefa](../design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Ações e affordance (o que é clicável, o que faz, em que ordem)](../design/conceitos/27-acoes-e-affordance.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../design/conceitos/28-formularios.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../design/conceitos/29-estados-e-retorno.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../design/conceitos/31-primeiro-uso.md) — UX design
- [Busca e filtros](../design/conceitos/32-busca-e-filtros.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Microcopy de ação e rótulo](../design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Chamada para ação](../design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Atrito: pedir pouco](../design/conceitos/59-atrito.md) — Conversão e posicionamento
<!-- indice:fim -->
