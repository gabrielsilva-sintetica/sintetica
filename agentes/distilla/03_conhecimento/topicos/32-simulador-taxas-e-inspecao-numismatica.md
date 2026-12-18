# Tópico 32 — Simulador de Taxas e Inspeção de Espécimes Físicos

**Contexto:** Plataformas de ativos físicos custodiados, numismática e marketplaces de alto valor  
**Objetivo:** Fornecer aos desenvolvedores front-end um guia metodológico para construir calculadoras interativas de taxas/custódia e visualizadores de espécimes físicos (anverso/reverso) com 0 KB de dependências externas, alto desempenho e máxima acessibilidade.

---

## 1. O Problema: Fricção Cognitiva e Medo de Taxas Ocultas

Em plataformas de colecionáveis físicos e instrumentos de custódia segura, o maior motivo de abandono no funil é a **insegurança quanto aos custos reais** (comissões, frete, seguro, custódia e proventos líquidos) e a **falta de tangibilidade do item guardado**.

Quando o usuário precisa abrir uma tabela estática em PDF ou calcular manualmente regras como "0,5% + R$ 1,00", o atrito mental paralisa a decisão.

---

## 2. Padrão A: Simulador de Custódia e Negociação Client-Side (0 KB JS)

### 2.1 Princípios de Engenharia
1. **Cálculo Reativo Local:** Toda a matemática roda no estado do componente (React/Svelte/Vanilla JS), sem chamadas de rede.
2. **Números Tabulares (`font-variant-numeric: tabular-nums`):** Evita que a interface trema ou mude de largura conforme os algarismos mudam.
3. **Detalhamento Bidirecional:**
   - Para quem vende: Valor Bruto -> (-) Comissão -> Valor Líquido a Receber.
   - Para quem guarda: Período de custódia (1 mês, 6 meses, 1 ano) -> Custo unitário e economia anual.

### 2.2 Exemplo de Implementação (React / TypeScript)

```tsx
import React, { useState } from 'react';

interface FeeConfig {
  feePercent: number; // ex: 0.005 (0.5%)
  feeFixed: number;   // ex: 1.00 (R$ 1,00)
  custodyMonthly: number; // R$ 3,00
  custodyAnnual: number;  // R$ 24,00
}

export function FeeSimulator({ config }: { config: FeeConfig }) {
  const [val, setVal] = useState<number>(1100);
  const [periodo, setPeriodo] = useState<'1m' | '6m' | '1a'>('1a');

  const comissao = val * config.feePercent + config.feeFixed;
  const liquidoVendedor = Math.max(0, val - comissao);

  const custoCustodia = periodo === '1a' 
    ? config.custodyAnnual 
    : periodo === '6m' 
      ? config.custodyMonthly * 6 
      : config.custodyMonthly;

  return (
    <div className="fee-calc-card">
      <h3>Simulador Factual de Negociação e Guarda</h3>
      
      {/* Seletor de Valor */}
      <div className="calc-row">
        <label htmlFor="valor-moeda">Valor de Referência (R$)</label>
        <input 
          id="valor-moeda"
          type="number" 
          value={val} 
          onChange={(e) => setVal(Number(e.target.value))}
          className="tinput"
        />
      </div>

      {/* Breakdown de Proventos */}
      <div className="calc-breakdown">
        <div className="calc-line">
          <span>Comissão de Negociação ({config.feePercent * 100}% + R$ {config.feeFixed.toFixed(2)}):</span>
          <strong className="tabular-num">R$ {comissao.toFixed(2)}</strong>
        </div>
        <div className="calc-line highlight">
          <span>Proventos Líquidos do Vendedor:</span>
          <strong className="tabular-num">R$ {liquidoVendedor.toFixed(2)}</strong>
        </div>
      </div>

      {/* Seletor de Período de Custódia */}
      <div className="calc-custody">
        <label>Período de Custódia em Cofre:</label>
        <div className="calc-tabs">
          <button 
            type="button" 
            className={periodo === '1m' ? 'tab active' : 'tab'}
            onClick={() => setPeriodo('1m')}
          >
            1 Mês (R$ 3,00)
          </button>
          <button 
            type="button" 
            className={periodo === '6m' ? 'tab active' : 'tab'}
            onClick={() => setPeriodo('6m')}
          >
            6 Meses (R$ 18,00)
          </button>
          <button 
            type="button" 
            className={periodo === '1a' ? 'tab active' : 'tab'}
            onClick={() => setPeriodo('1a')}
          >
            1 Ano (R$ 24,00 — Desconto de 33%)
          </button>
        </div>
        <div className="calc-line">
          <span>Custo de Guarda no Período:</span>
          <strong className="tabular-num">R$ {custoCustodia.toFixed(2)}</strong>
        </div>
      </div>
    </div>
  );
}
```

---

## 3. Padrão B: Visualizador Numismático com Alternância de Faces

### 3.1 Anatomia da Visualização
Moedas de coleção possuem duas faces indissociáveis:
1. **Anverso (Face de Valor / Efígie / República):** Identifica o valor de face, ano ou insígnia nacional.
2. **Reverso (Motivo Temático / Modalidade Olímpica / Comemorativo):** Onde reside o valor histórico de coleção.

### 3.2 Boas Práticas de UI:
- **Transição Suave sem Flickeio:** Usar CSS `transform: rotateY(180deg)` ou troca de opacidade de 0,2s com curvas cúbicas.
- **Ficha Técnica Integrada:** Acompanhar sempre de especificações físicas oficiais:
  - Diâmetro (mm)
  - Peso nominal e margem de tolerância (g)
  - Composição do metal (núcleo e anel)
  - Tipo de bordo (liso, serrilhado, intermitente)
  - Local de guarda física certificada

---

## 4. Checklist de Qualidade para Implementação

- [ ] Os valores monetários utilizam `font-variant-numeric: tabular-nums`?
- [ ] O simulador funciona sem requisições de rede ou dependências de bibliotecas de terceiros?
- [ ] Os botões de alternância possuem no mínimo 44px de área de clique para toque em dispositivos móveis?
- [ ] O layout quebra harmoniosamente em telas estreitas (320px) sem overflow horizontal?
- [ ] A terminologia respeita as diretrizes de compliance do projeto (sem ambiguidades regulatórias)?

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
<!-- indice:fim -->
