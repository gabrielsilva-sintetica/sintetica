# Padrões de UX e Front-end para Colecionáveis e Trading: Confiança, Liquidez e Simplicidade

**Resumo em 3 linhas**
1. Ativos de alto valor exigem design de confiança factual: selos periciais, status de custódia física (cofre/seguro) e ausência total de jargão alienante.
2. Market Snapshots, mini-tickers e tabelas comparativas devem usar tipografia tabular (`font-variant-numeric: tabular-nums`) e CSS Grid intrínseco leve (0 KB JS).
3. FAQs acessíveis com `<details>` semântico e animação via CSS Grid (`grid-template-rows`) eliminam atrito de conversão sem inflar o bundle.

---

## Quando usar / quando NÃO usar
- **Use em:** Landing pages e plataformas de ativos tangíveis, itens colecionáveis (numismática, relógios, arte), custódia física (RWA) e plataformas de negociação/fintech simplificada.
- **Não use:** Interfaces poluídas estilo "terminal Bloomberg" com 40 gráficos simultâneos para usuários comuns e colecionadores. A sofisticação reside na clareza e na eliminação de ruído.

---

## Lições Essenciais das 20 Plataformas Globais de Referência

### Colecionáveis Físicos (PCGS, NGC, Heritage, Goldin, PSA, Rally, Chrono24)
1. **Fotografia Macro Real:** Fotos autênticas em alta definição com iluminação rasante/halo dourado superam renderizações 3D genéricas.
2. **Inviolabilidade Factual:** Destacar que o item está "lacrado e intocado após perícia" converte muito mais do que promessas subjetivas.
3. **Liquidez no Cofre:** O maior argumento de conversão é a eliminação do frete e do risco de transporte ("negocie de dentro do cofre").

### Trading e Fintechs (Coinbase, Robinhood, Uniswap, Kraken, Gemini)
1. **Transparência de Taxas:** Exibir a taxa fixa de forma inequívoca cria credibilidade imediata.
2. **Ação em 1 Clique:** Menos campos e menor complexidade reduzem drasticamente o abandono de funil.
3. **Paciência com o Iniciante:** Termos técnicos devem ser traduzidos para linguagem cotidiana ("Comissão de negociação", "Custódia mensal", "Recibo digital lastreado").

---

## Componentes Reutilizáveis (Receitas de Código)

### 1. Market Snapshot Numismático / Mini-Ticker de Liquidez
Exibe cotação de referência, variação e status de custódia em CSS Grid intrínseco.

```html
<div class="market-snapshot" role="region" aria-label="Cotações de referência">
  <div class="market-card">
    <div class="market-card-top">
      <span class="market-badge-vault">100% Custodiado</span>
      <span class="market-asset-code">BR-2012-BANDEIRA</span>
    </div>
    <div class="market-card-body">
      <h3>Entrega da Bandeira · 2012</h3>
      <p class="market-spec">Moeda bimetálica · Cunhagem comemorativa</p>
      <div class="market-price-row">
        <span class="market-price">R$ 180,00</span>
        <span class="market-tag-liquidity">Alta Liquidez</span>
      </div>
    </div>
    <div class="market-card-footer">
      <span>Guarda: Cofre Sicoob</span>
      <a href="/cadastrar" class="market-action-link">Negociar &rarr;</a>
    </div>
  </div>
</div>
```

```css
.market-snapshot {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 20px;
  font-variant-numeric: tabular-nums;
}
.market-card {
  background: var(--card, #0f1e38);
  border: 1px solid var(--line-soft, rgba(201,162,75,0.2));
  border-radius: 12px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
}
.market-card:hover {
  transform: translateY(-3px);
  border-color: var(--gold, #c9a24b);
  box-shadow: 0 10px 24px rgba(0,0,0,0.3), 0 0 14px rgba(201,162,75,0.1);
}
.market-badge-vault {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(34, 197, 94, 0.12);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.3);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .08em;
  padding: 3px 9px;
  border-radius: 16px;
}
.market-price {
  font-family: var(--ff-display, serif);
  font-size: 24px;
  font-weight: 700;
  color: var(--text-strong, #fff);
}
```

---

### 2. Tabela Comparativa Factual: "Em Casa" vs. "Em Custódia Especializada"
Substitui listas genéricas de benefícios por uma comparação objetiva e transparente.

```html
<div class="custody-compare" role="table" aria-label="Comparativo de custódia e segurança">
  <div class="compare-row compare-header" role="row">
    <div class="compare-col-feature" role="columnheader">Critério</div>
    <div class="compare-col-risk" role="columnheader">Guardando em Casa</div>
    <div class="compare-col-safe" role="columnheader">No Real Olímpico</div>
  </div>
  <div class="compare-row" role="row">
    <div class="compare-col-feature" role="cell">Segurança física</div>
    <div class="compare-col-risk" role="cell">Vulnerável a furtos e assaltos</div>
    <div class="compare-col-safe" role="cell">Cofre especializado (padrão Sicoob)</div>
  </div>
  <div class="compare-row" role="row">
    <div class="compare-col-feature" role="cell">Preservação física</div>
    <div class="compare-col-risk" role="cell">Oxidação, poeira e desgaste</div>
    <div class="compare-col-safe" role="cell">Clima controlado e selo inviolável</div>
  </div>
  <div class="compare-row" role="row">
    <div class="compare-col-feature" role="cell">Liquidez e venda</div>
    <div class="compare-col-risk" role="cell">Lenta, sujeita a intermediários</div>
    <div class="compare-col-safe" role="cell">Marketplace direto com recebimento ágil</div>
  </div>
</div>
```

```css
.custody-compare {
  width: 100%;
  border: 1px solid var(--line, rgba(201,162,75,0.25));
  border-radius: 14px;
  overflow: hidden;
  background: var(--card, #0b1528);
}
.compare-row {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1.2fr;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--line-soft, rgba(255,255,255,0.06));
}
.compare-row:last-child {
  border-bottom: none;
}
.compare-header {
  background: rgba(201,162,75,0.08);
  font-weight: 700;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: var(--gold, #c9a24b);
}
.compare-col-risk {
  color: #f87171;
  font-size: 14px;
}
.compare-col-safe {
  color: #4ade80;
  font-weight: 600;
  font-size: 14px;
}
@media (max-width: 640px) {
  .compare-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 14px;
  }
  .compare-header {
    display: none;
  }
  .compare-col-feature {
    font-weight: 700;
    color: var(--text-strong, #fff);
  }
}
```

---

### 3. FAQ Acessível com `<details>` e Animação CSS Pura (Zero JS)
Utiliza `<details>` e `<summary>` nativos do HTML5, garantindo suporte total a leitores de tela e navegação por teclado (Enter/Espaço), com transição suave via CSS Grid.

```html
<div class="landing-faq">
  <details class="faq-item">
    <summary class="faq-question">
      <span>Como funciona a avaliação pericial e autenticidade da moeda?</span>
      <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="m6 9 6 6 6-6"/>
      </svg>
    </summary>
    <div class="faq-answer-wrap">
      <div class="faq-answer">
        <p>Cada item é inspecionado fisicamente por especialistas com pesagem de precisão, análise de relevo, diâmetro e conferência de cunhagem. Uma vez aprovado, o item recebe um laudo e é lacrado no acervo custodiado.</p>
      </div>
    </div>
  </details>
</div>
```

```css
.faq-item {
  border: 1px solid var(--line-soft, rgba(201,162,75,0.18));
  border-radius: 12px;
  background: var(--card, #0b1528);
  margin-bottom: 12px;
  transition: border-color .2s ease;
}
.faq-item[open] {
  border-color: var(--line, rgba(201,162,75,0.35));
}
.faq-question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-strong, #fff);
  cursor: pointer;
  list-style: none;
  user-select: none;
  min-height: 48px;
}
.faq-question::-webkit-details-marker {
  display: none;
}
.faq-chevron {
  color: var(--gold, #c9a24b);
  transition: transform .3s ease;
  flex-shrink: 0;
}
.faq-item[open] .faq-chevron {
  transform: rotate(180deg);
}
.faq-answer-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows .3s ease;
}
.faq-item[open] .faq-answer-wrap {
  grid-template-rows: 1fr;
}
.faq-answer {
  overflow: hidden;
}
.faq-answer p {
  padding: 0 22px 20px;
  margin: 0;
  color: var(--text-muted, #94a3b8);
  font-size: 15px;
  line-height: 1.65;
}
```

---

## Anti-padrões Identificados nas Análises que DEVEM Ser Evitados
1. **Termos Proibidos e Jargão Falso:** Nunca usar "token", "ativo digital", "crypto", "investimento garantido" para a própria plataforma. Isso gera desconfiança jurídica imediata e viola regulamentações.
2. **Gráficos Complexos Inúteis:** Inserir gráficos de candles japoneses e médias móveis em moedas de colecionador afasta quem tem R$ 1.000 em moedas no gaveteiro e quer apenas segurança e liquidez.
3. **Contratos Ilegíveis:** Forçar o usuário a ler 20 páginas de termos sem um sumário executivo com os pontos essenciais destacados (como prazos, taxas e cancelamento).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Contraste](../design/conceitos/07-contraste.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Processo de design e brief](../design/conceitos/16-processo-e-brief.md) — Processo (transversal)
<!-- indice:fim -->
