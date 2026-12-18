# I08 — Laboratório de recriação (repositório leilao-lab)

```
Projeto:   franco-leiloes (painel.projects.slug)
Natureza:  ESTUDO (derivado): experimento de validação
Gerado em: 2026-11-09 por docs/_ferramentas/indice_detalhado.py (10 itens)
Formato:   índice detalhado do processo/11 da Sintetica: id, localização exata, do que trata, entidades e palavras-chave, por que importa, tamanho
```

> **FASE DO PROJETO: ESTUDO e BENCHMARKING** (pré-proposta). O laboratório testa, em código, o que o estudo e o benchmark propõem; não é produto entregue.
> A chave estável de cada item é o **caminho**; o ID pode mudar quando entram arquivos novos.

**Último commit do laboratório:** `52b8c51 docs: corrige caminho citado em RETOMADA (2026-11-09)`. Repositório `gabrielsilva-sintetica/leilao-lab` (privado), local `C:\dev\leilao_lab`. Next.js 16 + TypeScript, domínio puro testado, Postgres/Supabase (provisório no projeto `sintetica-painel`), Vercel protegida, marca neutra. **Só nomes de variáveis em `docs/ENV_E_CHAVES.md`.**

**Código e testes por pasta (arquivos)**

| Pasta | Qtde | Arquivos |
|---|---:|---|
| `leilao-lab:(raiz)` | 7 | .env.example, .gitignore, eslint.config.mjs, next.config.ts, package.json, tsconfig.json, vitest.config.ts |
| `leilao-lab:app` | 16 | admin.css, auditoria.css, comitentes.css, componentes.css, entrar.css, globals.css, habilitacao.css, layout.tsx, lote.css, page.tsx, proposta.css, propostas.css, robots.ts, sala.css … (+2) |
| `leilao-lab:app/admin` | 9 | actions.ts, habilitacoes/page.tsx, layout.tsx, leiloes/[id]/lotes/novo/page.tsx, leiloes/[id]/page.tsx, leiloes/novo/page.tsx, page.tsx, propostas/actions.ts, propostas/page.tsx |
| `leilao-lab:app/api` | 9 | leiloes/[id]/estado/route.ts, lotes/[id]/automatico/route.ts, lotes/[id]/compra-direta/route.ts, lotes/[id]/estado/route.ts, lotes/[id]/lances/route.ts, lotes/[id]/propostas/route.ts, lotes/[id]/propostas/simulacao/route.ts, lotes/[id]/stream/route.ts, relogio/route.ts |
| `leilao-lab:app/auditoria` | 1 | [loteId]/page.tsx |
| `leilao-lab:app/comitentes` | 2 | [slug]/page.tsx, page.tsx |
| `leilao-lab:app/como-funciona` | 1 | page.tsx |
| `leilao-lab:app/entrar` | 2 | actions.ts, page.tsx |
| `leilao-lab:app/habilitacao` | 2 | actions.ts, page.tsx |
| `leilao-lab:app/lote` | 5 | [...caminho]/dados.ts, [...caminho]/layout.tsx, [...caminho]/loading.tsx, [...caminho]/page.tsx, not-found.tsx |
| `leilao-lab:app/propostas` | 1 | page.tsx |
| `leilao-lab:app/sala` | 2 | [leilaoId]/page.tsx, page.tsx |
| `leilao-lab:components` | 26 | AtualizarAuto.tsx, CartaoLote.tsx, ComitenteCartao.tsx, ContaChip.css, ContaChip.tsx, Contador.tsx, FocoAoMontar.tsx, FormularioAuto.tsx, FotoLote.tsx, GaleriaLote.tsx, HabilitacaoEtapas.tsx, HistoricoLances.tsx, LanceAutomatico.tsx, LinhaDoTempo.tsx … (+12) |
| `leilao-lab:components/admin` | 9 | AdminNav.tsx, FormAcao.tsx, FormDecisao.tsx, FormDecisaoProposta.tsx, FormLeilao.tsx, FormLote.tsx, FormSoftClose.tsx, acesso.tsx, campos.tsx |
| `leilao-lab:lib` | 14 | admin.ts, api.ts, contas.ts, custos-ui.ts, estado.ts, filtros.ts, formato.ts, habilitacao.ts, lote-ui.ts, proposta-ui.ts, seed.ts, seo.ts, sessao.ts, slug.ts |
| `leilao-lab:lib/cliente` | 2 | tempo.ts, useEstadoLote.ts |
| `leilao-lab:lib/dominio` | 8 | custos.ts, dinheiro.ts, lance.ts, pracas.ts, proposta.ts, regras.ts, tipos.ts, validacao.ts |
| `leilao-lab:lib/realtime` | 1 | servidor.ts |
| `leilao-lab:lib/store` | 5 | compartilhado.ts, index.ts, memoria.ts, postgres.ts, tipos.ts |
| `leilao-lab:qa` | 9 | funcional.js, habilitacao_e2e.js, qa.js, realtime_mock.js, realtime_real.js, reiniciar.sh, reiniciar_demo.js, seo_e2e.js, softclose_e2e.js |
| `leilao-lab:scripts` | 2 | migrar.mjs, pg-local.mjs |
| `leilao-lab:supabase/migrations` | 3 | 20261109000000_lab_schema.sql, 20261109010000_lab_automatico_sequencia.sql, 20261109020000_lab_proposta_venda.sql |
| `leilao-lab:tests` | 11 | admin-proposta.test.ts, admin.test.ts, dominio.test.ts, habilitacao.test.ts, lote.test.ts, postgres.test.ts, proposta-ui.test.ts, proposta.test.ts, sala.test.ts, seo.test.ts, store.test.ts |


| ID | Arquivo (caminho exato) | Do que trata | Entidades e palavras-chave | Por que importa | Tamanho |
|---|---|---|---|---|---|
| I08-001 | `leilao-lab:AGENTS.md` |  — This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be… | Seções: This is NOT the Next.js you know | — | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 1 KB |
| I08-002 | `leilao-lab:README.md` | Leilão Lab — Privado. Implantado na Vercel com proteção de deploy (autenticação) em todos os ambientes e `noindex`. Marca neutra do laboratório. Nenhum nome, logotipo ou foto de empresa real. Sem pagamento real, sem dinheiro real, sem dados pessoais reais. | Seções: Documentos; Stack; Comandos; Estrutura; Segredos | Postgres ×7; Supabase ×6; Vercel ×3; Realtime ×3; Inter ×2 / termos: documentos, stack, comandos, estrutura, segredos | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 3 KB |
| I08-003 | `leilao-lab:docs/BRIEF_FATIAS.md` | Brief comum das fatias 1 e 2 (laboratório) — Escrito em 09/11/2026 pelo Tópico 4. Vale para quem for implementar telas no laboratório (pessoa ou agente). | Seções: Já existe (não refazer; ler antes de escrever); Regras invioláveis; Qualidade exigida (QA que vou rodar: 375, 768 e 1440 px, axe, `prefers-reduced-motion`); Como trabalhar sem atrapalhar os outros | lote ×4; contador ×2 / termos: existe, refazer, escrever, regras, invioláveis, qualidade | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 4 KB |
| I08-004 | `leilao-lab:docs/COBERTURA.md` | Cobertura do laboratório (09/11/2026, noite) — Escrito pelo Tópico 4 a pedido da coordenação. Referências neutras (ver `RASTREABILIDADE.md`). Os números abaixo vêm de contagem feita à mão sobre `M13 §13.2`, a tabela mestre do M13 (§12.2) e os itens ER-M03, ER-M05 e ER-M06; a classificação "parcial" é… | Seções: 1. Os 25 itens LAB; 2. Itens RC do MVP que o lab exercita; 3. Itens observados (M06, M03, M05) sem contrapartida no lab; 4. Proposta de ordem da fatia 3 (não construir ainda; aguarda coordenação e Gabriel); 5.… | LAB- ×43; RC- ×31; lote ×17; proposta ×16; habilitação ×5; auditório ×3; edital ×3; favoritos ×3 / termos: atualização, noite, exercita, observados, contrapartida, proposta | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 11 KB |
| I08-005 | `leilao-lab:docs/ENV_E_CHAVES.md` | Variáveis de ambiente do laboratório (R5) — Tabela viva. Só nomes, nunca valores. Valores ficam fora do Git e do chat: `.env.local` (não versionado) e, na Vercel, projeto `leilao-lab`, ambiente production, tipo Sensitive. O `.env.example` traz os mesmos nomes. Ao criar, mudar ou apagar uma variável:… | Seções: As 6 variáveis do laboratório; Outras variáveis que o código lê (não são configuração do laboratório); Observações | Vercel ×18; Supabase ×11; Postgres ×2; Realtime ×2 / termos: variáveis, laboratório, outras, código, configuração, observações | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 4 KB |
| I08-006 | `leilao-lab:docs/LAB_LOG.md` | LAB_LOG — Leilão Lab — Diário do laboratório. Cada entrada: data, decisão ou aprendizado, motivo. O que falta fica no fim. | Seções: 2026-11-09 · Início; Persistência e tempo real (09/11/2026); O que falta; Banco hospedado ligado (09/11/2026, noite); Correções D-LAB, rastreabilidade e cobertura (09/11/2026, noite); Decisão de custo e escopo… | lote ×33; LAB- ×24; Supabase ×20; Vercel ×17; Realtime ×12; Postgres ×10; proposta ×10; relógio ×7 / termos: noite, fatia, passo, 2026-11-09, início, persistência | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 22 KB |
| I08-007 | `leilao-lab:docs/RASTREABILIDADE.md` | Rastreabilidade do laboratório (feature → fonte → estado) — Escrito em 09/11/2026 pelo Tópico 4, a pedido da coordenação. Uma linha por funcionalidade, rota ou regra do laboratório. Nada aqui nomeia empresa real: as referências são neutras ("ER M06 §3.4" = engenharia reversa do módulo 6, seção 3.4 do desenho proposto;… | Seções: Como ler; 1. Vitrine e descoberta (fatia 1); 2. Página do lote (fatia 1); 3. Sala, habilitação e termo (fatias 1 e 2); 4. Motor de lance (fatia 2); 5. Lance automático (fatia 2); 6. Tempo real, persistência e… | RC- ×81; lote ×52; LAB- ×22; proposta ×12; comitente ×10; Postgres ×6; habilitação ×6; RQ- ×6 / termos: fatia, lance, vitrine, descoberta, página, habilitação | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 19 KB |
| I08-008 | `leilao-lab:docs/RETOMADA.md` | Retomada do laboratório (versão curta) — Escrito em 09/11/2026 (noite). A versão completa, com benchmark e contexto do estudo, fica fora do repositório. O disco vale mais que este arquivo: confira com `git log` antes de confiar. | Seções: Estado; Infraestrutura; Verificação (nesta ordem, em Git Bash); Regras; Nunca testado | LAB- ×10; Vercel ×6; Supabase ×3 / termos: estado, infraestrutura, verificação, nesta, ordem, regras | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 3 KB |
| I08-009 | `leilao-lab:docs/SUPABASE_PASSO_A_PASSO.md` | Supabase: passo a passo para ligar o laboratório — Escrito em 09/11/2026 pelo Tópico 4. Quem executa é o Gabriel (o Claude não cria conta nem projeto, não cria recurso com custo e não vê as chaves). Tempo estimado: 15 a 20 minutos. Plano gratuito basta. Se em qualquer tela aparecer cobrança ou pedido de… | Seções: 1. Criar o projeto (conta da Sintetica); 2. Copiar três informações; 3. Testar no seu computador; 4. Conferir a segurança no painel; 5. Vercel (projeto `leilao-lab`, time Sintetica); 6. Verificar no ar; O que não foi… | Vercel ×17; Supabase ×10; Realtime ×4; lote ×3; Postgres ×2 / termos: projeto, sintetica, criar, conta, copiar, informações | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 5 KB |
| I08-010 | `leilao-lab:docs/ambiente/MUDANCAS_INFRA.md` | Registro de mudanças de infraestrutura (R6) — Contas usadas: GitHub `gabrielsilva-sintetica`; Vercel time `sintetica-solutions`; Supabase organização da Sintetica. Não foram usadas a conta da Iocus nem a de cliente. | Seções: Pendências deste registro | Vercel ×10; Supabase ×7; proposta ×4; lote ×3; LAB- ×3; Realtime ×2 / termos: pendências, deste, registro | Documentação do laboratório (experimento de validação do estudo; congelado em 09/11/2026). | 5 KB |
