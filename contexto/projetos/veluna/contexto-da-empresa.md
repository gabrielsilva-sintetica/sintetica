# contexto-da-empresa.md — Veluna (produto da Sintetica)

```
Projeto:        veluna
Empresa:        a própria Sintetica Solutions (Veluna é o superagente de marketing e o monorepo dos subagentes da Sintetica; "Veluna" também foi o nome operacional antigo da empresa, hoje marca de produto)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/veluna.md (levantamento de 2026-10-20), contexto/MESTRE_CONTEXTO_SINTETICA.md §4 e §10, contexto/06_respostas_do_gabriel_2026-10-27.md, painel.projects (summary: "Produto da Sintetica. [CONFIRMAR] descrição e estado")
```

## 1. Quem é a empresa
A Sintetica Solutions (resumo em `contexto/projetos/painel-a2a/contexto-da-empresa.md`). A Veluna é o produto de marketing e de agentes que a empresa constrói sobre o que aprendeu com os clientes (São José Viagens, IOCUS, Via Permuta, Áurea, FENSOR). Histórico: em 2025 a tese **VERXA** (holding/ecossistema) incluía a Veluna; em 2026 a "poda" fez de nome sem operação própria um produto, não uma empresa.

## 2. Serviços que a Sintetica faz com ela
| Peça | Para que serve | Estado (foto de 20/10) |
|---|---|---|
| **Veluna** (superagente) | decide o que dizer, para quem, quando e por quê (copy, hooks, oferta, persona, funil, benchmarking); não gera peça: escreve o briefing e invoca o subagente certo | v1.0 em ~90%, parada desde 27/09 |
| **Prompt-Lens 4.0** | traduz ideia e referência em prompt de mídia executável (imagem, vídeo, layout, deck) | treino por lotes L8–L16G mesclado; fluxo no Sim Studio aguarda OK |
| **Finder** | aquisição e expansão de leads B2B (dados abertos da Receita, rede societária) | método pronto; sem lista final; será subagente da Veluna |
| **Zombee** | agentes conversacionais operacionais no Sim Studio + WhatsApp + Sheets | método e skills prontos; DOIZ-SDR aguarda import no Sim |
| Veluna-Plataforma e Zombee-Plataforma | `/chat` e `/admin`; CRM Next.js do Zombee | funcional/mock; parada desde 28/09 |
| Máquina de Vendas | conceito/PoC de inteligência comercial | **o Gabriel retoma noutro momento; não pensar em convergência com o CRM do Zombee agora** |

## 3. Objetivos dela com o serviço
- Objetivo declarado de produto: **MVD** (distribuição mínima viável): tudo que um agente aprende vira skill reutilizável.
- Usar o próprio método nos clientes (criativos da FENSOR e da Áurea, agentes da Via Permuta e do IOCUS) e, depois, vender como produto. Metas e prazos: **a confirmar**.

## 4. Marca, linguagem e regras
- Método técnico recorrente: *a LLM interpreta, a Function decide*; fatos separados de persuasão (leitor × estrategista × redator); layout travado; documentos de entrada fixos; zero invenção.
- Dados de cliente nomeados nunca no núcleo do método (`[SLOT]`). **Alerta:** o Finder V3 (2025) coletava endereço residencial e telefone pessoal alegando LGPD sem validação jurídica; o Finder atual (Receita em lote + rede societária) é o caminho mais seguro.
- Prompts de mídia sempre no formato PromptLens (8 blocos, linha única, termina em `AVOID:`).

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Levantamento do monorepo | `contexto/projetos/veluna.md` (30 KB), `veluna-prompt-lens.md` (25 KB), `veluna-finder.md` (34 KB), `zombee-agente.md` (15 KB), `zombee-plataforma.md`, `veluna-plataforma.md`, `maquina-de-vendas.md` |
| Repositório | `gabrielsilva-sintetica/veluna` (privado; também `veluna-plataforma`, `zombee-plataforma`) |
| Compêndio de continuidade das contas Claude | `continuidade/multi_agent_continuity/` |
| Histórico | `contexto/historico/` (12 MDs) |

## 6. A confirmar
- [ ] Descrição e estado oficiais do produto Veluna (o painel ainda diz "[CONFIRMAR]") — Gabriel.
- [ ] Decisão sobre as sobras do treino do Prompt-Lens — Gabriel.
