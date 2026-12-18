---
id: experimentacao
titulo: "Experimentação (A/B)"
familia: conversao
grupo: medicao
pergunta: "temos tráfego, hipótese, métrica e amostra para que este teste responda algo — ou outro método decide melhor?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 26 C15 (A/B confiável: quando não usar, hipótese, amostra, não espiar, 3 resultados, SRM, ≥ 10 mil usuários/mês) — 2026-10-23"
  - "doc 25 §1.1 (GoodUI: olhar o poder estatístico), §1.3 (CXL: nota de IA parece medição e é opinião), §1.9 (Unbounce: benchmark é ordem de grandeza), §2.8–2.9 (GrowthBook, PostHog) — 2026-10-23"
  - "tópico 36 Como validar/medir (conversão antes × depois; A/B com hipótese, KPI, amostra e SRM escritos antes) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: LC p45–46, p43 (testar vários 'decorados' e trocar o principal pelo que performa; pesquisar demanda antes de produzir), T4D passos 7 e 24 (taxas de abertura e clique; custo por lead, conversão, ticket médio, retorno sobre anúncio) — 2026-10-27"
  - "Evan Miller, How Not To Run an A/B Test (evanmiller.org) — 2026-10-28"
medidas:
  - "todo teste tem hipótese, métrica primária, efeito mínimo, amostra e duração escritos ANTES | ficha de teste (03_conhecimento/copy/07-checklists-e-revisao) | seção Como medir"
  - "poder ≥ 80% para o efeito mínimo; sem parar antes da amostra; SRM conferido (p ≥ 0,01) | GrowthBook ou calculadora de amostra | seção Como medir"
  - "com < 10 mil usuários/mês na página, decisão por pesquisa qualitativa e antes × depois, não por A/B | analytics | doc 26 C15"
topicos: [36, 26]
docs: [25, 26]
repos: [growthbook, posthog-js, vercel-flags]
vm: []
ferramentas: []
toolkits: []
starter_kit: []
links: [ecommerce-conversao.md, ux-pesquisa.md]
mcp: [@growthbook/mcp, @posthog/mcp, @openfeature/mcp]
conceitos: [preco-e-ancoragem, coerencia-de-destino, processo-e-brief, pesquisa-e-teste-com-usuarios, decisao-registrada-e-medicao]
tensoes: []
---

# 61 — Experimentação (A/B)

## Em uma frase
Um teste A/B só decide quando há tráfego, uma hipótese escrita antes, uma métrica, uma amostra calculada e disciplina
para não espiar; sem isso, pesquisa qualitativa e comparação antes × depois decidem melhor — e cada decisão vira um
par "situação → mudança → resultado" para o treino.

## Quando importa e quando não usar
- Importa ao escolher entre títulos, ofertas, ordem de seções, destaque de plano, texto de botão, campos de formulário,
  assuntos de e-mail.
- **Não use A/B** com pouco tráfego (< ~10 mil usuários/mês na página), várias variáveis ao mesmo tempo, público mal
  definido, sem resultado mensurável, pergunta de "por quê", ou em protótipo (doc 26 C15). Aí: teste com 5 pessoas,
  teste dos 5 segundos, entrevista, antes × depois com cautela.
- Não confunda nota de ferramenta de IA com medida (doc 25 §1.3).

## O que a evidência diz
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C15] Muitas equipes rodam A/B, poucas rodam testes confiáveis: hipótese vaga, amostra
  errada, espiar, ler errado. Hipótese = o que muda, para quem, resultado esperado, KPI definido antes. Amostra e
  duração calculadas; parar quando "parece ganhar" infla falso positivo. Três resultados: ganhou, perdeu,
  inconclusivo. Desconfiar de resultado bom demais (lei de Twyman, maldição do vencedor); conferir SRM. Indicado para
  ≥ 10 mil usuários/mês.
- [OBSERVADO 2026-10-23: doc 25 §1.1] GoodUI publica amostra e poder: um teste com 27 mil visitas teve 99,9% de poder; outro, com
  34 mil, só 57,1%. Antes de citar "aumentou Y%", olhe o poder.
- [LIDO 2026-10-23: doc 25 §1.3] IA acelera triagem e hipóteses; notas exatas dela ("42%") parecem medição e são opinião.
- [NÃO CONFIRMADO 2026-10-23: doc 25 §1.9] Mediana de conversão de landing 6,6% (Unbounce, 2024): ordem de grandeza, não meta;
  meça a página contra ela mesma.
- [LIDO 2026-10-27: LC p45–46] Prática de criador: o mesmo produto ganha vários anúncios e vídeos, um por "decorado"; o que
  performa melhor pode virar o argumento principal. É experimentação por ângulo, sem estatística formal.
- [LIDO 2026-10-27: LC p43] Antes de produzir, olhar se o tema já tem demanda comprovada (muitos vídeos com muitas visualizações)
  — pesquisa de demanda antes do teste.
- [LIDO 2026-10-27: T4D passo 24] Vocabulário do funil: custo por lead, conversão de lead, ticket médio, retorno sobre o
  investimento em anúncio; copy melhora cada degrau (abertura, clique, compra).

## Regras de decisão
- **Menos de 10 mil usuários/mês na página → não use A/B**; decida por pesquisa e antes × depois (doc 26 C15).
- **Tráfego primeiro:** calcule a amostra para o efeito mínimo que importa (MDE). Se a duração passar de 4 semanas,
  não teste — mude por pesquisa e meça antes × depois [INFERÊNCIA 2026-10-27: limite desta base, ciclo de negócio].
- **Uma hipótese por teste**, escrita: "Para [público], mudar [X] para [Y] aumenta [métrica primária] porque [motivo]."
- **Métrica primária = a ação de negócio** (cadastro, compra), não clique intermediário; cliques são secundários.
- **Duração mínima de 1 ciclo semanal completo**; não parar antes da amostra; não espiar para decidir.
- **Conferir SRM** (divisão real × planejada) antes de ler o resultado; SRM → resultado descartado.
- **Inconclusivo é resultado:** registre e escolha pelo critério de clareza/custo.
- **Ganho > 20% numa mudança pequena → desconfie** e reteste (Twyman).
- **Teste ângulos grandes antes de detalhes:** promessa/decorado, oferta, ordem — depois cor de botão.
- **Divida tráfego no servidor** (flags) para não pagar JS nem piscar a página.
- **Todo teste vira registro:** situação, hipótese, variação, resultado, decisão — é o par de treino do Pilar 3.

## Como vira interface
- Variação escolhida no servidor (flag por cookie de sessão) e renderizada no HTML; evento de conversão no servidor.
- Ficha de teste e checklist: [`03_conhecimento/copy/07-checklists-e-revisao/checklist-de-revisao.md`](../../copy/07-checklists-e-revisao/checklist-de-revisao.md);
  como gerar ângulos de copy para testar: [`03_conhecimento/copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md`](../../copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md) · [engenharia-social](../../copy/08-por-fonte/engenharia-social.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md) · [tyson4d-guia-2025](../../copy/08-por-fonte/tyson4d-guia-2025.md).

## Tokens e componentes
- Componentes não sabem que estão em teste: recebem o texto/variação por props do servidor.
- Peças: [growthbook](https://github.com/growthbook/growthbook) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (SDK e `@growthbook/mcp` — use chave só de leitura), [posthog-js](https://github.com/PostHog/posthog-js) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina)
  (`@posthog/mcp`; atenção ao custo de JS e `style=` no cliente, tópico 36 Performance), [vercel-flags](https://github.com/vercel/flags) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina)
  (flags no servidor; `@openfeature/mcp`); [tópico 26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md)
  (medição); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) (como validar).

## Piso técnico
- Sem pisca (flicker): variação no servidor; sem script de teste bloqueando a renderização.
- Teste só depois do consentimento quando usar identificador; nada de dado pessoal no evento.
- Variações passam no mesmo piso de acessibilidade e de desempenho que o controle.

## Evidência de mercado
- [LIDO 2026-10-28: Evan Miller, How Not To Run an A/B Test] Espiar e parar quando "deu significativo" infla o falso
  positivo: no exemplo do autor, 26,1% em vez de 5%. Correção: fixar a amostra antes (regra de bolso n = 16σ²/δ²) ou
  usar desenho sequencial/bayesiano.
- [LIDO 2026-10-27: 05_terceiros/repos_ref/MANIFESTO.md] Bibliotecas de experimento estudadas no repositório: GrowthBook (SDK JS e
  React, MIT), PostHog (`posthog-js`), Vercel Flags (flags no servidor).
- [OBSERVADO 2026-10-23: doc 25 §1.1] GoodUI: 673 testes publicados com amostra e poder; o resultado em si fica atrás de assinatura.

## Como medir
1. **Ficha de teste** preenchida antes (hipótese, métrica, MDE, amostra, duração, data de leitura). Limiar: 100% dos
   testes; teste sem ficha não vale.
2. **Poder:** ≥ 80% para o MDE (calculadora do GrowthBook ou equivalente). Abaixo disso, não rode.
3. **SRM:** qui-quadrado da divisão; p < 0,01 → descarta.
4. **Registro:** cada teste vira linha no registro de decisões (conceito 64, a ligar no merge) com o resultado.

## Treino
1. Escreva 3 hipóteses para uma landing (título, oferta, ordem), calcule a amostra para MDE de 10% e diga quais são
   viáveis com 5 mil visitas/mês. Entrega: fichas + decisão por método.
2. Leia 5 testes do GoodUI e classifique pelo poder: quais você citaria?
3. Para um produto com pouco tráfego, desenhe o plano alternativo: teste dos 5 segundos + 5 entrevistas + antes × depois.

## Tensões e erros comuns
- Testar cor de botão com 2 mil visitas; parar no dia em que "ganhou"; métrica de clique em vez de compra; trocar o
  título no celular sem declarar o teste ([60](60-coerencia-de-destino.md)); citar % de agência sem método.
- "Testar decorados" (LC) é boa disciplina de ângulos; sem amostra, é palpite com dados.

## Onde aplicar
- **Landing:** promessa e oferta antes de detalhes; destinos por campanha comparados por UTM.
- **Loja:** custo total, prova e frete perto da compra; poucas variáveis por vez.
- **SaaS/painel:** página de preço (destaque, período, unidade); onboarding.
- **App:** testes por versão/flag com métrica de retenção; com pouco uso, pesquisa.
- **E-mail:** assunto com amostra; mesma ação, ângulo diferente.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [growthbook](https://github.com/growthbook/growthbook) · [posthog-js](https://github.com/PostHog/posthog-js) · [vercel-flags](https://github.com/vercel/flags)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md) · [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **MCPs:** [@growthbook/mcp](../../../04_recursos/mcp/catalogo.md) · [@posthog/mcp](../../../04_recursos/mcp/catalogo.md) · [@openfeature/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Preço e ancoragem](58-preco-e-ancoragem.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Processo de design e brief](16-processo-e-brief.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
- **Quem aponta para cá:** [Processo de design e brief](16-processo-e-brief.md) · [Preço e ancoragem](58-preco-e-ancoragem.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
